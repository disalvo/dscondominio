<?php

namespace App\Http\Controllers;

use App\Models\Usuario;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class PasswordResetController extends Controller
{
    public function __construct()
    {
    }

    public function forgot(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
        ]);

        $email = $request->input('email');

        $usuario = Usuario::where('email', $email)->first();

        $genericMessage = 'Se o e-mail existir na base, você receberá um link para criar uma nova senha.';

        if (!$usuario) {
            return response()->json(['error' => false, 'msg' => $genericMessage]);
        }

        if ($usuario->password_reset_requested_at) {
            $lastRequest = Carbon::parse($usuario->password_reset_requested_at);
            $diffInMinutes = $lastRequest->diffInMinutes(Carbon::now());

            if ($diffInMinutes < 30) {
                return response()->json([
                    'error' => true,
                    'msg' => 'Você já solicitou um link de redefinição de senha recentemente. Aguarde 30 minutos para uma nova solicitação.',
                ], 429);
            }
        }

        $token = Str::random(64);
        $expiresAt = Carbon::now()->addHour();

        $usuario->password_reset_token = $token;
        $usuario->password_reset_expires_at = $expiresAt;
        $usuario->password_reset_requested_at = Carbon::now();
        $usuario->login_blocked = true;
        $usuario->save();

        try {
            Mail::send('emails.reset_senha', ['token' => $token, 'usuario' => $usuario], function ($msg) use ($usuario) {
                $msg->to([$usuario->email])
                    ->subject(env('NOME_SISTEMA', 'DSCondominio') . ' - Redefinição de senha');
            });
        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => 'Erro ao enviar email. Tente novamente mais tarde.'], 500);
        }

        return response()->json(['error' => false, 'msg' => $genericMessage]);
    }

    public function reset(Request $request)
    {
        $request->validate([
            'token' => 'required|string',
            'senha' => [
                'required',
                'string',
                'min:8',
                'regex:/[A-Z]/',
                'regex:/[a-z]/',
                'regex:/[0-9]/',
                'regex:/[@$!%*?&#]/',
            ],
        ], [
            'senha.min' => 'A senha deve ter no mínimo 8 caracteres.',
            'senha.regex' => 'A senha deve conter pelo menos uma letra maiúscula, uma minúscula, um número e um caractere especial.',
        ]);

        $token = $request->input('token');

        $usuario = Usuario::where('password_reset_token', $token)
            ->where('password_reset_expires_at', '>', Carbon::now())
            ->first();

        if (!$usuario) {
            return response()->json([
                'error' => true,
                'msg' => 'Token inválido ou expirado. Solicite um novo link de redefinição de senha.',
            ], 400);
        }

        $usuario->senha = Hash::make($request->input('senha'));
        $usuario->password_reset_token = null;
        $usuario->password_reset_expires_at = null;
        $usuario->password_reset_requested_at = null;
        $usuario->login_blocked = false;
        $usuario->save();

        try {
            Mail::send('emails.senha_alterada', ['usuario' => $usuario], function ($msg) use ($usuario) {
                $msg->to([$usuario->email])
                    ->subject(env('NOME_SISTEMA', 'DSCondominio') . ' - Senha alterada com sucesso');
            });
        } catch (\Exception $e) {
        }

        return response()->json(['error' => false, 'msg' => 'Senha alterada com sucesso.']);
    }
}
