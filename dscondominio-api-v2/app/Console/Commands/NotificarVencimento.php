<?php

namespace App\Console\Commands;

use App\Models\AssinaturaLog;
use App\Models\CondominioAssinatura;
use App\Models\Usuario;
use App\Services\PushNotificationService;
use Carbon\Carbon;
use Illuminate\Console\Command;

class NotificarVencimento extends Command
{
    protected $signature = 'assinaturas:notificar-vencimento';
    protected $description = 'Notifica síndicos sobre vencimento de assinatura';

    public function handle(PushNotificationService $pushService)
    {
        $diasAntes = (int) config('services.asaas.dias_antes_vencimento', 5);
        $dataAlvo = Carbon::today()->addDays($diasAntes);

        $assinaturas = CondominioAssinatura::where('status', 'ativo')
            ->whereDate('proximo_vencimento', $dataAlvo)
            ->get();

        $this->info("Encontradas {$assinaturas->count()} assinaturas com vencimento em {$diasAntes} dias.");

        foreach ($assinaturas as $assinatura) {
            if (AssinaturaLog::where('condominio_assinatura_id', $assinatura->id)
                ->where('acao', 'notificacao_vencimento_enviada')
                ->whereDate('created_at', Carbon::today())
                ->exists()
            ) {
                $this->info("Notificação já enviada hoje para assinatura #{$assinatura->id}. Pulando.");
                continue;
            }

            $usuarios = Usuario::where('condominio_id', $assinatura->condominio_id)
                ->whereIn('perfil', ['S', 'A'])
                ->get();

            foreach ($usuarios as $usuario) {
                if (!$usuario->email_reservas) {
                    $this->info("Usuário #{$usuario->id} não optou por notificações. Pulando.");
                    continue;
                }

                $pushService->notificarVencimento($usuario, $assinatura);
            }

            AssinaturaLog::create([
                'condominio_assinatura_id' => $assinatura->id,
                'acao' => 'notificacao_vencimento_enviada',
                'detalhes' => [
                    'dias_antecedencia' => $diasAntes,
                    'proximo_vencimento' => $assinatura->proximo_vencimento?->format('Y-m-d'),
                ],
                'origem' => 'cron',
                'created_at' => Carbon::now(),
            ]);
        }

        $this->info('Notificações de vencimento processadas.');
    }
}
