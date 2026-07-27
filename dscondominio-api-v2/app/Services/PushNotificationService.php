<?php

namespace App\Services;

use App\Models\CondominioAssinatura;
use App\Models\PushSubscription;
use App\Models\Usuario;
use Illuminate\Support\Facades\Log;

class PushNotificationService
{
    public function notificarVencimento(Usuario $usuario, CondominioAssinatura $assinatura): bool
    {
        $diasRestantes = now()->diffInDays($assinatura->proximo_vencimento, false);

        if ($diasRestantes < 0) {
            $diasText = 'venceu';
        } elseif ($diasRestantes === 0) {
            $diasText = 'vence hoje';
        } elseif ($diasRestantes === 1) {
            $diasText = 'vence em 1 dia';
        } else {
            $diasText = "vence em {$diasRestantes} dias";
        }

        $payload = json_encode([
            'title' => "Assinatura {$diasText}",
            'body' => "Sua assinatura do plano {$assinatura->plano->nome} vence em {$assinatura->proximo_vencimento?->format('d/m/Y')}. Valor R$ " . number_format($assinatura->plano->preco, 2, ',', '.') . " será cobrado via PIX.",
            'url' => '/assinatura',
        ]);

        $subscriptions = PushSubscription::where('usuario_id', $usuario->id)->get();

        if ($subscriptions->isEmpty()) {
            return false;
        }

        $vapidPublicKey = config('services.asaas.vapid_public_key');
        $vapidPrivateKey = config('services.asaas.vapid_private_key');
        $vapidSubject = config('services.asaas.vapid_subject');

        if (!$vapidPublicKey || !$vapidPrivateKey) {
            Log::warning('VAPID keys not configured. Push notification skipped.');
            return false;
        }

        try {
            $auth = [
                'VAPID' => [
                    'subject' => $vapidSubject ?? 'mailto:admin@dscondominio.com.br',
                    'publicKey' => $vapidPublicKey,
                    'privateKey' => $vapidPrivateKey,
                ],
            ];

            foreach ($subscriptions as $sub) {
                try {
                    $webPush = new \Minishlink\WebPush\WebPush($auth);
                    $webPush->queueNotification(
                        $sub->endpoint,
                        $payload,
                        $sub->keys_p256dh,
                        $sub->keys_auth,
                        true
                    );
                    $webPush->flush();
                } catch (\Exception $e) {
                    Log::warning("Push notification failed for user {$usuario->id}: {$e->getMessage()}");
                }
            }

            return true;
        } catch (\Exception $e) {
            Log::warning("Push notification error: {$e->getMessage()}");
            return false;
        }
    }
}
