<?php

namespace App\Http\Controllers;

use App\Jobs\ProcessAsaasWebhookJob;
use Illuminate\Http\Request;

class WebhookAsaasController extends Controller
{
    public function __construct()
    {
    }

    public function handle(Request $request)
    {
        $accessToken = $request->header('access_token');
        $expectedToken = config('services.asaas.webhook_token');

        if (!$accessToken || $accessToken !== $expectedToken) {
            return response()->json(['error' => true, 'msg' => 'Unauthorized.'], 401);
        }

        $payload = $request->all();

        ProcessAsaasWebhookJob::dispatch($payload);

        return response()->json(['error' => false, 'msg' => 'Webhook received.']);
    }
}
