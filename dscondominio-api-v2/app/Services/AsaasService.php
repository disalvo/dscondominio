<?php

namespace App\Services;

use App\Models\AssinaturaLog;
use App\Models\CondominioAssinatura;
use App\Models\Pagamento;
use App\Models\Plano;
use Carbon\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class AsaasService
{
    protected ?string $baseUrl;
    protected ?string $apiKey;
    protected ?string $webhookToken;
    protected bool $sandbox;
    protected int $diasInadimplencia;
    protected int $diasSuspensao;

    protected int $consecutive5xx = 0;
    protected const MAX_CONSECUTIVE_5XX = 3;

    public function __construct()
    {
        $config = config('services.asaas');
        $this->baseUrl = $config['base_url'] ?? null;
        $this->apiKey = $config['api_key'] ?? null;
        $this->webhookToken = $config['webhook_token'] ?? null;
        $this->sandbox = (bool) ($config['sandbox'] ?? true);
        $this->diasInadimplencia = (int) ($config['dias_inadimplencia'] ?? 7);
        $this->diasSuspensao = (int) ($config['dias_suspensao'] ?? 15);
    }

    protected function client()
    {
        return Http::withToken($this->apiKey)
            ->baseUrl($this->baseUrl)
            ->timeout(15)
            ->retry(3, function (int $attempt, \Exception $e) {
                return match ($attempt) {
                    1 => 2000,
                    2 => 10000,
                    3 => 60000,
                    default => 2000,
                };
            })
            ->throw(function ($response) {
                if ($response->serverError()) {
                    $this->consecutive5xx++;
                    if ($this->consecutive5xx >= self::MAX_CONSECUTIVE_5XX) {
                        abort(503, json_encode(['error' => true, 'msg' => 'Serviço de pagamento indisponível. Tente novamente em alguns instantes.']));
                    }
                } else {
                    $this->consecutive5xx = 0;
                }
            });
    }

    public function criarCliente(string $nome, string $cpfCnpj, string $email): string
    {
        $response = $this->client()->get('/v3/customers', [
            'cpfCnpj' => preg_replace('/\D/', '', $cpfCnpj),
        ]);

        $customers = $response->json('data', []);

        if (!empty($customers)) {
            return $customers[0]['id'];
        }

        $response = $this->client()->post('/v3/customers', [
            'name' => $nome,
            'cpfCnpj' => preg_replace('/\D/', '', $cpfCnpj),
            'email' => $email,
        ]);

        return $response->json('id');
    }

    public function criarAssinatura(int $condominioId, int $planoId): array
    {
        $existing = CondominioAssinatura::where('condominio_id', $condominioId)
            ->whereIn('status', ['ativo', 'inadimplente', 'trial'])
            ->first();

        if ($existing && $existing->asaas_subscription_id) {
            $plano = Plano::find($planoId);
            return [
                'assinatura' => $existing,
                'plano' => $plano,
            ];
        }

        $plano = Plano::findOrFail($planoId);
        $condominio = \App\Models\Condominio::findOrFail($condominioId);

        $customerId = $this->criarCliente(
            $condominio->nome,
            $condominio->cnpj ?? '00000000000000',
            'condominio' . $condominioId . '@dscondominio.com.br'
        );

        $response = $this->client()->post('/v3/subscriptions', [
            'customer' => $customerId,
            'billingType' => 'PIX',
            'cycle' => 'MONTHLY',
            'value' => (float) $plano->preco,
            'description' => 'Plano ' . $plano->nome,
        ]);

        $subscriptionId = $response->json('id');
        $pixResponse = $this->client()->get("/v3/subscriptions/{$subscriptionId}/payments");
        $payments = $pixResponse->json('data', []);
        $pixInfo = null;

        if (!empty($payments)) {
            $paymentId = $payments[0]['id'];
            $pixQrCode = $this->client()->get("/v3/payments/{$paymentId}/pixQrCode");
            $pixInfo = $pixQrCode->json();
        }

        $assinatura = CondominioAssinatura::create([
            'condominio_id' => $condominioId,
            'plano_id' => $planoId,
            'asaas_subscription_id' => $subscriptionId,
            'asaas_customer_id' => $customerId,
            'status' => 'trial',
            'proximo_vencimento' => Carbon::now()->addMonth(),
            'trial_ends_at' => Carbon::now()->addDays(7),
        ]);

        AssinaturaLog::create([
            'condominio_assinatura_id' => $assinatura->id,
            'acao' => 'assinatura_criada',
            'detalhes' => [
                'plano_id' => $planoId,
                'plano_nome' => $plano->nome,
                'asaas_subscription_id' => $subscriptionId,
                'asaas_customer_id' => $customerId,
            ],
            'origem' => 'manual',
            'created_at' => Carbon::now(),
        ]);

        $condominio->plano_id = $planoId;
        $condominio->save();

        Cache::forget("condominio:{$condominioId}:limits");

        return [
            'assinatura' => $assinatura,
            'plano' => $plano,
            'pix' => $pixInfo,
        ];
    }

    public function cancelarAssinatura(string $subscriptionId): void
    {
        $this->client()->delete("/v3/subscriptions/{$subscriptionId}");

        $assinatura = CondominioAssinatura::where('asaas_subscription_id', $subscriptionId)->first();
        if ($assinatura) {
            $assinatura->status = 'cancelado';
            $assinatura->save();

            AssinaturaLog::create([
                'condominio_assinatura_id' => $assinatura->id,
                'acao' => 'assinatura_cancelada',
                'detalhes' => [
                    'asaas_subscription_id' => $subscriptionId,
                ],
                'origem' => 'manual',
                'created_at' => Carbon::now(),
            ]);

            Cache::forget("condominio:{$assinatura->condominio_id}:limits");
        }
    }

    public function processarWebhook(array $payload): void
    {
        $eventType = $payload['event'] ?? null;
        $subscriptionId = $payload['payment']['subscription'] ?? ($payload['subscription']['id'] ?? null);
        $paymentId = $payload['payment']['id'] ?? null;

        if (!$eventType) {
            return;
        }

        $sanitizedPayload = $this->sanitizePayload($payload);

        switch ($eventType) {
            case 'PAYMENT_RECEIVED':
                $this->handlePaymentReceived($payload, $subscriptionId, $paymentId, $sanitizedPayload);
                break;

            case 'PAYMENT_OVERDUE':
                $this->handlePaymentOverdue($payload, $subscriptionId, $paymentId, $sanitizedPayload);
                break;

            case 'PAYMENT_REFUNDED':
            case 'CHARGEBACK_REQUESTED':
                $this->handlePaymentRefunded($payload, $subscriptionId, $paymentId, $sanitizedPayload);
                break;

            case 'SUBSCRIPTION_DELETED':
                $this->handleSubscriptionDeleted($payload, $subscriptionId, $sanitizedPayload);
                break;
        }
    }

    protected function handlePaymentReceived(array $payload, ?string $subscriptionId, ?string $paymentId, array $sanitizedPayload): void
    {
        if (!$subscriptionId) {
            return;
        }

        $assinatura = CondominioAssinatura::where('asaas_subscription_id', $subscriptionId)->first();
        if (!$assinatura) {
            return;
        }

        $receivedValue = (float) ($payload['payment']['value'] ?? 0);
        $expectedValue = $assinatura->plano ? (float) $assinatura->plano->preco : 0;

        $newStatus = $receivedValue >= $expectedValue ? 'ativo' : 'inadimplente';

        $assinatura->status = $newStatus;
        $assinatura->last_webhook_at = Carbon::now();
        $assinatura->save();

        // Idempotência: verificar se pagamento já foi registrado
        $pagamentoExistente = $paymentId ? Pagamento::where('gateway_payment_id', $paymentId)->first() : null;
        $duplicado = $pagamentoExistente !== null;

        if (!$duplicado && $paymentId) {
            $vencimento = $payload['payment']['dueDate'] ?? $assinatura->proximo_vencimento?->format('Y-m-d') ?? now()->format('Y-m-d');
            $dataPagamento = $payload['payment']['clientPaymentDate'] ?? now()->toDateTimeString();
            $formaPagamento = $payload['payment']['billingType'] ?? 'PIX';

            Pagamento::create([
                'condominio_assinatura_id' => $assinatura->id,
                'condominio_id' => $assinatura->condominio_id,
                'gateway_payment_id' => $paymentId,
                'gateway' => 'asaas',
                'valor' => $receivedValue,
                'forma_pagamento' => $formaPagamento,
                'status' => 'RECEIVED',
                'vencimento' => $vencimento,
                'data_pagamento' => $dataPagamento,
                'description' => $payload['payment']['description'] ?? null,
            ]);

            // Ajuste Automático da Data de Vencimento
            $nextDueDate = $payload['payment']['nextDueDate'] ?? null;
            if ($nextDueDate) {
                $novaData = Carbon::parse($nextDueDate);
            } else {
                $novaData = Carbon::parse($assinatura->proximo_vencimento ?? now())->addMonth();
            }

            if ($novaData->greaterThan(Carbon::parse($assinatura->proximo_vencimento ?? now()->subDay()))) {
                $assinatura->proximo_vencimento = $novaData;
                $assinatura->save();
            }
        }

        AssinaturaLog::create([
            'condominio_assinatura_id' => $assinatura->id,
            'acao' => 'pagamento_recebido_' . $newStatus,
            'detalhes' => [
                'valor_recebido' => $receivedValue,
                'valor_esperado' => $expectedValue,
                'payment_id' => $paymentId,
                'duplicado' => $duplicado,
                'novo_vencimento' => $assinatura->proximo_vencimento?->format('Y-m-d'),
            ],
            'origem' => 'webhook',
            'created_at' => Carbon::now(),
        ]);

        Cache::forget("condominio:{$assinatura->condominio_id}:limits");
    }

    public function sincronizarPagamentos(): void
    {
        $assinaturas = CondominioAssinatura::whereNotNull('asaas_subscription_id')->get();

        foreach ($assinaturas as $assinatura) {
            $offset = 0;
            $limit = 100;

            do {
                $response = $this->client()->get('/v3/payments', [
                    'subscription' => $assinatura->asaas_subscription_id,
                    'offset' => $offset,
                    'limit' => $limit,
                ]);

                $payments = $response->json('data', []);

                foreach ($payments as $p) {
                    $statusMap = [
                        'RECEIVED' => 'RECEIVED',
                        'PENDING' => 'PENDING',
                        'OVERDUE' => 'OVERDUE',
                        'REFUNDED' => 'REFUNDED',
                        'CONFIRMED' => 'RECEIVED',
                    ];

                    $status = $statusMap[$p['status']] ?? $p['status'];

                    Pagamento::updateOrCreate(
                        ['gateway_payment_id' => $p['id']],
                        [
                            'condominio_assinatura_id' => $assinatura->id,
                            'condominio_id' => $assinatura->condominio_id,
                            'gateway' => 'asaas',
                            'valor' => $p['value'] ?? 0,
                            'forma_pagamento' => $p['billingType'] ?? 'PIX',
                            'status' => $status,
                            'vencimento' => $p['dueDate'] ?? $assinatura->proximo_vencimento,
                            'data_pagamento' => $p['clientPaymentDate'] ?? $p['paymentDate'] ?? null,
                            'description' => $p['description'] ?? null,
                        ]
                    );
                }

                $offset += $limit;
                $hasMore = count($payments) >= $limit;
            } while ($hasMore);
        }
    }

    protected function handlePaymentOverdue(array $payload, ?string $subscriptionId, ?string $paymentId, array $sanitizedPayload): void
    {
        if (!$subscriptionId) {
            return;
        }

        $assinatura = CondominioAssinatura::where('asaas_subscription_id', $subscriptionId)->first();
        if (!$assinatura) {
            return;
        }

        $diasAtraso = $this->diasInadimplencia;

        $assinatura->status = 'inadimplente';
        $assinatura->last_webhook_at = Carbon::now();
        $assinatura->save();

        AssinaturaLog::create([
            'condominio_assinatura_id' => $assinatura->id,
            'acao' => 'pagamento_vencido',
            'detalhes' => [
                'payment_id' => $paymentId,
                'dias_inadimplencia' => $diasAtraso,
            ],
            'origem' => 'webhook',
            'created_at' => Carbon::now(),
        ]);

        Cache::forget("condominio:{$assinatura->condominio_id}:limits");
    }

    protected function handlePaymentRefunded(array $payload, ?string $subscriptionId, ?string $paymentId, array $sanitizedPayload): void
    {
        if (!$subscriptionId) {
            return;
        }

        $assinatura = CondominioAssinatura::where('asaas_subscription_id', $subscriptionId)->first();
        if (!$assinatura) {
            return;
        }

        $planoGratuito = Plano::where('slug', 'gratuito')->first();
        if ($planoGratuito) {
            $assinatura->plano_id = $planoGratuito->id;
            $assinatura->condominio()->update(['plano_id' => $planoGratuito->id]);
        }

        $assinatura->status = 'suspenso';
        $assinatura->last_webhook_at = Carbon::now();
        $assinatura->save();

        AssinaturaLog::create([
            'condominio_assinatura_id' => $assinatura->id,
            'acao' => 'pagamento_estornado',
            'detalhes' => [
                'event_type' => $payload['event'] ?? null,
                'payment_id' => $paymentId,
            ],
            'origem' => 'webhook',
            'created_at' => Carbon::now(),
        ]);

        Cache::forget("condominio:{$assinatura->condominio_id}:limits");
    }

    protected function handleSubscriptionDeleted(array $payload, ?string $subscriptionId, array $sanitizedPayload): void
    {
        if (!$subscriptionId) {
            return;
        }

        $assinatura = CondominioAssinatura::where('asaas_subscription_id', $subscriptionId)->first();
        if (!$assinatura) {
            return;
        }

        $planoGratuito = Plano::where('slug', 'gratuito')->first();
        if ($planoGratuito) {
            $assinatura->plano_id = $planoGratuito->id;
            $assinatura->condominio()->update(['plano_id' => $planoGratuito->id]);
        }

        $assinatura->status = 'cancelado';
        $assinatura->last_webhook_at = Carbon::now();
        $assinatura->save();

        AssinaturaLog::create([
            'condominio_assinatura_id' => $assinatura->id,
            'acao' => 'subscription_deleted',
            'detalhes' => [
                'asaas_subscription_id' => $subscriptionId,
            ],
            'origem' => 'webhook',
            'created_at' => Carbon::now(),
        ]);

        Cache::forget("condominio:{$assinatura->condominio_id}:limits");
    }

    public function sincronizarStatus(): void
    {
        $offset = 0;
        $limit = 100;

        do {
            $response = $this->client()->get('/v3/subscriptions', [
                'offset' => $offset,
                'limit' => $limit,
            ]);

            $subscriptions = $response->json('data', []);

            foreach ($subscriptions as $sub) {
                $assinatura = CondominioAssinatura::where('asaas_subscription_id', $sub['id'])->first();
                if (!$assinatura) {
                    continue;
                }

                $statusMap = [
                    'ACTIVE' => 'ativo',
                    'OVERDUE' => 'inadimplente',
                    'SUSPENDED' => 'suspenso',
                    'CANCELED' => 'cancelado',
                ];

                $newStatus = $statusMap[$sub['status']] ?? $assinatura->status;

                if ($newStatus !== $assinatura->status) {
                    $assinatura->status = $newStatus;
                    $assinatura->save();

                    AssinaturaLog::create([
                        'condominio_assinatura_id' => $assinatura->id,
                        'acao' => 'status_sincronizado',
                        'detalhes' => [
                            'status_anterior' => $assinatura->getOriginal('status'),
                            'novo_status' => $newStatus,
                        ],
                        'origem' => 'cron',
                        'created_at' => Carbon::now(),
                    ]);

                    Cache::forget("condominio:{$assinatura->condominio_id}:limits");
                }
            }

            $offset += $limit;
            $hasMore = count($subscriptions) >= $limit;
        } while ($hasMore);
    }

    public function processarTrialsExpirados(): void
    {
        $trialsExpirados = CondominioAssinatura::where('status', 'trial')
            ->where('trial_ends_at', '<', Carbon::now())
            ->get();

        $planoGratuito = Plano::where('slug', 'gratuito')->first();

        foreach ($trialsExpirados as $assinatura) {
            $assinatura->status = 'cancelado';
            if ($planoGratuito) {
                $assinatura->plano_id = $planoGratuito->id;
                $assinatura->condominio()->update(['plano_id' => $planoGratuito->id]);
            }
            $assinatura->save();

            AssinaturaLog::create([
                'condominio_assinatura_id' => $assinatura->id,
                'acao' => 'trial_expirado',
                'detalhes' => [
                    'trial_ends_at' => $assinatura->getOriginal('trial_ends_at'),
                ],
                'origem' => 'cron',
                'created_at' => Carbon::now(),
            ]);

            Cache::forget("condominio:{$assinatura->condominio_id}:limits");
        }
    }

    public function processarInadimplencia(): void
    {
        $inadimplentes = CondominioAssinatura::where('status', 'inadimplente')
            ->where('last_webhook_at', '<', Carbon::now()->subDays($this->diasInadimplencia))
            ->get();

        foreach ($inadimplentes as $assinatura) {
            $assinatura->status = 'suspenso';
            $assinatura->save();

            AssinaturaLog::create([
                'condominio_assinatura_id' => $assinatura->id,
                'acao' => 'suspenso_por_inadimplencia',
                'detalhes' => [
                    'dias_sem_pagamento' => Carbon::parse($assinatura->last_webhook_at)->diffInDays(Carbon::now()),
                ],
                'origem' => 'cron',
                'created_at' => Carbon::now(),
            ]);

            Cache::forget("condominio:{$assinatura->condominio_id}:limits");
        }
    }

    protected function sanitizePayload(array $payload): array
    {
        $sanitized = $payload;

        foreach ($sanitized as $key => &$value) {
            if (is_string($value) && Str::length($value) > 0) {
                $value = Str::mask($value, '*', 0, min(Str::length($value), 4));
            } elseif (is_array($value)) {
                $value = $this->sanitizePayload($value);
            }
        }

        return $sanitized;
    }
}
