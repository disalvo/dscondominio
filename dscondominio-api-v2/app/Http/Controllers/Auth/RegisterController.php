<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\Condominio;
use App\Models\CondominioInvite;
use App\Models\SindicoCondominios;
use App\Models\Usuario;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class RegisterController extends Controller
{
    public function __construct()
    {
    }

    public function registerCondominio(Request $request)
    {
        $request->validate([
            'nome' => 'required|string|max:50',
            'email' => 'required|email|max:50',
            'senha' => [
                'required',
                'string',
                'min:8',
                'regex:/[A-Z]/',
                'regex:/[a-z]/',
                'regex:/[0-9]/',
                'regex:/[@$!%*?&#]/',
            ],
            'cpf_cnpj' => 'nullable|string|max:20',
            'cep' => 'required|string|max:8',
            'condominio_nome' => 'required|string|max:255',
            'endereco' => 'required|string|max:255',
            'numero' => 'required|string|max:10',
            'bairro' => 'required|string|max:45',
            'cidade' => 'required|string|max:100',
            'uf' => 'required|string|max:2',
            'bloco' => 'nullable|string|max:10',
            'unidade' => 'nullable|string|max:10',
        ], [
            'senha.min' => 'A senha deve ter no mínimo 8 caracteres.',
            'senha.regex' => 'A senha deve conter pelo menos uma letra maiúscula, uma minúscula, um número e um caractere especial.',
        ]);

        $existingCondominio = Condominio::where('cep', $request->input('cep'))
            ->where('numero', $request->input('numero'))
            ->first();

        if ($existingCondominio) {
            return response()->json([
                'error' => true,
                'msg' => 'Já existe um condomínio cadastrado com este CEP e número.',
            ], 422);
        }

        $condominio = Condominio::create([
            'nome' => $request->input('condominio_nome'),
            'endereco' => $request->input('endereco'),
            'numero' => $request->input('numero'),
            'bairro' => $request->input('bairro'),
            'cidade' => $request->input('cidade'),
            'uf' => $request->input('uf'),
            'cep' => $request->input('cep'),
        ]);

        $cpfCnpj = $request->input('cpf_cnpj', '00000000000');

        $usuario = Usuario::create([
            'nome' => $request->input('nome'),
            'email' => $request->input('email'),
            'senha' => Hash::make($request->input('senha')),
            'cpf_cnpj' => $cpfCnpj,
            'perfil' => Usuario::PERFIL_SINDICO,
            'condominio_id' => $condominio->id,
            'bloco' => $request->input('bloco'),
            'unidade' => $request->input('unidade'),
        ]);

        SindicoCondominios::create([
            'usuario_id' => $usuario->id,
            'condominio_id' => $condominio->id,
            'padrao' => true,
        ]);

        $token = Str::random(64);
        $expiresAt = Carbon::now()->addDays(7);

        CondominioInvite::create([
            'condominio_id' => $condominio->id,
            'token' => $token,
            'email_sindico' => $usuario->email,
            'expires_at' => $expiresAt,
        ]);

        $inviteLink = env('APP_URL', 'https://app.dscondominio.com') . '/register-morador/' . $token;

        return response()->json([
            'error' => false,
            'result' => [
                'usuario' => [
                    'id' => $usuario->id,
                    'nome' => $usuario->nome,
                    'email' => $usuario->email,
                    'perfil' => $usuario->perfil,
                    'condominio_id' => $usuario->condominio_id,
                    'bloco' => $usuario->bloco,
                    'unidade' => $usuario->unidade,
                ],
                'condominio' => [
                    'id' => $condominio->id,
                    'nome' => $condominio->nome,
                    'endereco' => $condominio->endereco,
                    'numero' => $condominio->numero,
                    'bairro' => $condominio->bairro,
                    'cidade' => $condominio->cidade,
                    'uf' => $condominio->uf,
                    'cep' => $condominio->cep,
                ],
                'invite_link' => $inviteLink,
            ],
        ], 201);
    }

    public function inviteInfo($token)
    {
        $invite = CondominioInvite::where('token', $token)->first();

        if (!$invite) {
            return response()->json([
                'error' => true,
                'msg' => 'Token de convite inválido.',
            ], 404);
        }

        if ($invite->used) {
            return response()->json([
                'error' => true,
                'msg' => 'Este convite já foi utilizado.',
            ], 400);
        }

        if (Carbon::now()->greaterThan($invite->expires_at)) {
            return response()->json([
                'error' => true,
                'msg' => 'Este convite expirou.',
            ], 400);
        }

        $condominio = Condominio::find($invite->condominio_id);

        if (!$condominio) {
            return response()->json([
                'error' => true,
                'msg' => 'Condomínio não encontrado.',
            ], 404);
        }

        return response()->json([
            'error' => false,
            'result' => [
                'condominio' => [
                    'id' => $condominio->id,
                    'nome' => $condominio->nome,
                    'cep' => $condominio->cep,
                    'numero' => $condominio->numero,
                    'localidade' => $condominio->cidade,
                    'uf' => $condominio->uf,
                ],
                'email_sindico' => $invite->email_sindico,
            ],
        ]);
    }

    public function registerMorador(Request $request)
    {
        if ($request->has('perfil')) {
            return response()->json([
                'error' => true,
                'msg' => 'Não é permitido definir o perfil. O papel de morador é atribuído automaticamente.',
            ], 422);
        }

        $request->validate([
            'nome' => 'required|string|max:50',
            'email' => 'required|email|max:50',
            'senha' => [
                'required',
                'string',
                'min:8',
                'regex:/[A-Z]/',
                'regex:/[a-z]/',
                'regex:/[0-9]/',
                'regex:/[@$!%*?&#]/',
            ],
            'cpf_cnpj' => 'nullable|string|max:20',
            'token' => 'required|string',
            'bloco' => 'nullable|string|max:10',
            'unidade' => 'nullable|string|max:10',
        ], [
            'senha.min' => 'A senha deve ter no mínimo 8 caracteres.',
            'senha.regex' => 'A senha deve conter pelo menos uma letra maiúscula, uma minúscula, um número e um caractere especial.',
        ]);

        $invite = CondominioInvite::where('token', $request->input('token'))->first();

        if (!$invite) {
            return response()->json([
                'error' => true,
                'msg' => 'Token de convite inválido.',
            ], 404);
        }

        if ($invite->used) {
            return response()->json([
                'error' => true,
                'msg' => 'Este convite já foi utilizado.',
            ], 400);
        }

        if (Carbon::now()->greaterThan($invite->expires_at)) {
            return response()->json([
                'error' => true,
                'msg' => 'Este convite expirou.',
            ], 400);
        }

        $condominio = Condominio::find($invite->condominio_id);

        if (!$condominio) {
            return response()->json([
                'error' => true,
                'msg' => 'Condomínio não encontrado.',
            ], 404);
        }

        $emailExists = Usuario::where('email', $request->input('email'))
            ->where('condominio_id', $condominio->id)
            ->first();

        if ($emailExists) {
            return response()->json([
                'error' => true,
                'msg' => 'Este e-mail já está cadastrado neste condomínio.',
            ], 422);
        }

        $cpfCnpj = $request->input('cpf_cnpj', '00000000000');

        $apiToken = Str::random(60);
        $dataValidade = Carbon::now()->modify('+' . env('API_TOKEN_VALIDADE', 60) . ' minutes');

        $usuario = Usuario::create([
            'nome' => $request->input('nome'),
            'email' => $request->input('email'),
            'senha' => Hash::make($request->input('senha')),
            'cpf_cnpj' => $cpfCnpj,
            'perfil' => Usuario::PERFIL_MORADOR,
            'condominio_id' => $condominio->id,
            'bloco' => $request->input('bloco'),
            'unidade' => $request->input('unidade'),
            'api_token' => $apiToken,
            'api_token_validade' => $dataValidade,
        ]);

        $invite->used = true;
        $invite->save();

        return response()->json([
            'error' => false,
            'result' => [
                'usuario' => [
                    'id' => $usuario->id,
                    'nome' => $usuario->nome,
                    'email' => $usuario->email,
                    'perfil' => $usuario->perfil,
                    'condominio_id' => $usuario->condominio_id,
                    'bloco' => $usuario->bloco,
                    'unidade' => $usuario->unidade,
                ],
                'api_token' => $apiToken,
                'condominio' => [
                    'id' => $condominio->id,
                    'nome' => $condominio->nome,
                ],
            ],
        ], 201);
    }
}
