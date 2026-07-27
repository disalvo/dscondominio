<?php

namespace App\Http\Controllers;

use App\Models\PushSubscription;
use App\Models\Usuario;
use Illuminate\Http\Request;

class PushSubscriptionController extends Controller
{
    public function __construct()
    {
        $this->middleware('auth:api');
    }

    public function store(Request $request)
    {
        $request->validate([
            'endpoint' => 'required|string',
            'keys.p256dh' => 'required|string',
            'keys.auth' => 'required|string',
        ]);

        $token = $request->header('Authorization-Key') ?? $request->bearerToken();
        $usuario = Usuario::where('api_token', $token)->first();

        if (!$usuario) {
            return response()->json(['error' => true, 'msg' => 'Usuário não autenticado.'], 401);
        }

        PushSubscription::create([
            'usuario_id' => $usuario->id,
            'endpoint' => $request->input('endpoint'),
            'keys_p256dh' => $request->input('keys.p256dh'),
            'keys_auth' => $request->input('keys.auth'),
        ]);

        return response()->json(['error' => false, 'result' => ['success' => true]]);
    }
}
