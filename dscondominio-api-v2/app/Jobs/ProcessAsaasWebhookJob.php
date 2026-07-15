<?php

namespace App\Jobs;

use App\Models\WebhookEvent;
use App\Services\AsaasService;
use Carbon\Carbon;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class ProcessAsaasWebhookJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $tries = 3;
    public $backoff = [30, 120, 300];

    protected array $payload;

    public function __construct(array $payload)
    {
        $this->payload = $payload;
    }

    public function handle(): void
    {
        $eventType = $this->payload['event'] ?? null;
        $asaasWebhookId = $this->payload['id'] ?? ($this->payload['event'] . '_' . ($this->payload['payment']['id'] ?? Str::random(16)));
        $subscriptionId = $this->payload['payment']['subscription'] ?? ($this->payload['subscription']['id'] ?? null);

        if (!$eventType) {
            return;
        }

        $existing = WebhookEvent::where('asaas_webhook_id', $asaasWebhookId)->first();
        if ($existing) {
            return;
        }

        DB::beginTransaction();
        try {
            WebhookEvent::create([
                'asaas_webhook_id' => $asaasWebhookId,
                'event_type' => $eventType,
                'subscription_id' => $subscriptionId,
                'payment_id' => $this->payload['payment']['id'] ?? null,
                'raw_payload' => $this->payload,
                'processed_at' => null,
                'status' => 'success',
                'created_at' => Carbon::now(),
            ]);

            if ($subscriptionId) {
                $assinatura = \App\Models\CondominioAssinatura::where('asaas_subscription_id', $subscriptionId)
                    ->lockForUpdate()
                    ->first();

                if (!$assinatura) {
                    DB::rollBack();
                    if ($this->attempts() < $this->tries) {
                        $this->release(30);
                    }
                    return;
                }
            }

            $asaasService = new AsaasService();
            $asaasService->processarWebhook($this->payload);

            WebhookEvent::where('asaas_webhook_id', $asaasWebhookId)
                ->update(['processed_at' => Carbon::now()]);

            DB::commit();
        } catch (\Exception $e) {
            DB::rollBack();

            try {
                WebhookEvent::create([
                    'asaas_webhook_id' => $asaasWebhookId,
                    'event_type' => $eventType,
                    'subscription_id' => $subscriptionId,
                    'payment_id' => $this->payload['payment']['id'] ?? null,
                    'raw_payload' => $this->payload,
                    'processed_at' => Carbon::now(),
                    'status' => 'fail',
                    'created_at' => Carbon::now(),
                ]);
            } catch (\Exception $inner) {
            }

            Log::error('ProcessAsaasWebhookJob failed', [
                'error' => $e->getMessage(),
                'payload' => $this->payload,
            ]);

            throw $e;
        }
    }
}
