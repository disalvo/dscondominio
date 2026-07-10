<?php

namespace App\Http\Controllers;

use App\Models\Condominio;
use App\Models\SindicoCondominios;
use App\Models\Usuario;
use App\Models\Endereco;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\View;
use Illuminate\Support\Str;

class UsuariosController extends Controller
{
    /**
     * UsuariosController constructor.
     */
    public function __construct()
    {
        parent::__construct();

        $this->middleware('auth:api', ['except' => ['login', 'logged']]);
    }

    public function login(Request $request)
    {
        try {
            $request->validate([
                'email' => 'required',
                'senha' => 'required'
            ]);

            $users = Usuario::where('email', $request->input('email'))
                ->orderBy('bloco', 'asc')
                ->orderBy('unidade', 'asc');

            if($request->input('unidade') && !is_null($request->input('unidade'))) {
                $users = $users->where('id', $request->input('unidade'));
            }

            $users = $users->get();

            if(!$users) {
                throw new \Exception('Dados inválidos.');
            }

            $user = null;

            if(count($users) > 1) {
                $unidades = [];

                // Removendo os usuários que a senha não bate
                foreach($users as $i => $user) {
                    if (!Hash::check($request->input('senha'), $user->senha)) {
                        unset($users[$i]);
                    }
                }

                foreach($users as $user) {
                    // se for morador e associado a um condomínio deletado/inativo
                    if ($user->perfil === Usuario::PERFIL_MORADOR && !$user->condominio) {
                        continue;
                    }


                    $unidade = ($user->perfil === 'A')
                        ? 'ADMINISTRADOR'
                        : Usuario::getMultiplosCondominioParaLogin($user);

                    $unidades[] = [
                        'id'        => $user->id,
                        'unidade'   => $unidade
                    ];
                }

                if(empty($unidades)) {
                    throw new \Exception('Dados inválidos.');
                }

                if(!empty($unidades) && count($users) > 1) {
                    return response()->json(['unidades' => $unidades]);
                }
            }

            // se só achou um usuário, vamos validar os dados
            if(count($users) === 1) {
                $user = is_array($users) ? $users[0] : $users->first();
                if (!Hash::check($request->input('senha'), $user->senha)) {
                    throw new \Exception('Dados inválidos.');
                }
            }

            if(!($user instanceof Usuario)) {
                throw new \Exception('Dados inválidos.');
            }

            if ($user->login_blocked) {
                throw new \Exception('Sua conta está temporariamente bloqueada. Crie uma nova senha através do link "Esqueci minha senha".');
            }

            $dataValidade = new \DateTime;

            $apiToken = Str::random(60);
            $dataValidade->modify('+' . env('API_TOKEN_VALIDADE') . ' minutes');

            // Verifica se o token registrado na tabela, ainda é válido. Se for, iremos mantê-lo
            $dastaValidadeAtual = new \DateTime($user->api_token_validade);

            if(new \DateTime < $dastaValidadeAtual) {
                $apiToken = $user->api_token;
            }

            Usuario::find($user->id)->update([
                'api_token' => $apiToken,
                'api_token_validade' => $dataValidade
            ]);

            return response()->json([
                'error' => false,
                'id' => $user->id,
                'api_token' => $apiToken,
                'nome' => $user->nome,
                'email' => $user->email,
                'perfil' => $user->perfil,
                'condominio_id' => $user->condominio_id,
                'condominio_nome' => (!is_null($user->condominio)) ? $user->condominio->nome : null,
                'unidadeStr' => Usuario::getMultiplosCondominioParaLogin($user),
                'unidadesDisponiveis' => Usuario::getMultiplosCondominio($user, $user->id),
            ]);

        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 500);
        }
    }

    public function logout(Request $request)
    {
        try {
            $user = Usuario::where('api_token', $request->input('sessionKey'))->first();

            if(!$user)
                throw new \Exception('Token de autenticação inválido.');

            $user->api_token = null;
            $user->api_token_validade = null;
            $user->save();

            return response()->json(['error' => false]);

        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 500);
        }

    }

    public function logged(Request $request)
    {
        try {
            $authKey = null;

            if(!is_null($request->header('Authorization-Key'))) {
                $authKey = $request->header('Authorization-Key');
            }

            if(is_null($authKey) && !is_null($request->bearerToken())) {
                $authKey = $request->bearerToken();
            }

            if(!is_null($request->get('_t'))) {
                $authKey = $request->get('_t');
            }

            if(is_null($authKey) || empty($authKey)) {
                throw new \Exception('Token de autorização não encontrado.');
            }

            $user = Usuario::where('api_token', $authKey)->first();

            if(!$user) {
                throw new \Exception('Usuário não logado');
            }

            return response()->json([
                'id' => $user->id,
                'api_token' => $user->api_token,
                'nome' => $user->nome,
                'email' => $user->email,
                'perfil' => $user->perfil,
                'condominio_id' => $user->condominio_id,
                'condominio_nome' => (!is_null($user->condominio)) ? $user->condominio->nome : null,
                'unidades' => Usuario::getMultiplosCondominio($user, $user->id)
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 500);
        }
    }

    /**
     * @return \Illuminate\Http\JsonResponse
     */
    public function index(Request $request)
    {
        try {
            $condominioId = $request->get('condominio_id');

            if (!$condominioId || is_null($condominioId) || !is_numeric($condominioId)) {
                throw new \Exception('Falta parâmetro [condominio_id] ou é inválido.');
            }

            $usuarios = Usuario::where('condominio_id', $condominioId)
                ->select('id', 'nome', 'email', 'unidade', 'bloco', 'perfil')
                ->orderBy('bloco')
                ->orderBy('unidade')
                ->orderBy('nome')
                ->get();

            return response()->json($usuarios);
        } catch (\Exception $e) {
            return response()->json(['msg' => $e->getMessage()], 400);
        }
    }

    public function create(Request $request)
    {
        try {
            $user = Usuario::where('email', $request->input('email'))
                ->where('bloco', $request->input('bloco'))
                ->where('unidade', $request->input('unidade'))
                ->first();

            if($user)
                throw new \Exception('Email já cadastrado para este bloco/unidade.');

            $perfil = $request->input('perfil');
            $usuario = new Usuario;
            $usuario->nome = mb_strtoupper($request->input('nome'));
            $usuario->email = $request->input('email');
            $usuario->senha = Hash::make($request->input('senha'));
            $usuario->cpf_cnpj = $usuario->formatCnpjCpf($request->input('cpf_cnpj'));
            $usuario->bloco = $request->input('bloco');
            $usuario->unidade = $request->input('unidade');
            $usuario->condominio_id = $request->input('condominioId');
            $usuario->perfil = $request->input('perfil');

            $usuario->save();

            return response()->json(['msg' => 'Usuário cadastrado com sucesso.']);
        } catch (\Exception $e) {
            return response()->json(['msg' => $e->getMessage()], 500);
        }
    }

    public function update(Request $request, $id)
    {
        try {
            if (!$id) {
                throw new \Exception('Usuário inválido');
            }

            $usuario = Usuario::find($id);

            if (!$usuario) {
                throw new \Exception('Usuário não encontrado');
            }

            // Verifica permissão: admin/síndico podem atualizar qualquer um, morador só o próprio
            $usuarioLogado = $this->usuario;
            if (!$usuarioLogado->isAdmin() && !$usuarioLogado->isSindico() && $usuarioLogado->id !== $usuario->id) {
                throw new \Exception('Sem permissão para atualizar este usuário');
            }

            // Atualiza apenas os campos presentes no request, preservando os demais
            if ($request->has('nome')) {
                $usuario->nome = mb_strtoupper($request->input('nome'));
            }

            if ($request->has('email')) {
                $usuario->email = $request->input('email');
            }

            if ($request->has('cpf_cnpj')) {
                $usuario->cpf_cnpj = $usuario->formatCnpjCpf($request->input('cpf_cnpj'));
            }

            if ($request->has('bloco')) {
                $usuario->bloco = $request->input('bloco');
            }

            if ($request->has('unidade')) {
                $usuario->unidade = $request->input('unidade');
            }

            if ($request->has('condominioId')) {
                $usuario->condominio_id = $request->input('condominioId');
            }

            if ($request->has('perfil')) {
                $usuario->perfil = $request->input('perfil');
            }

            if ($request->has('senha') && trim($request->input('senha')) !== '') {
                $usuario->senha = Hash::make($request->input('senha'));
            }

            $usuario->save();

            return response()->json(['error' => false]);

        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 500);
        }
    }

    public function updateNotificacoes(Request $request, $id)
    {
        try {
            if (!$id) {
                throw new \Exception('Usuário inválido');
            }

            $usuario = Usuario::find($id);
            $usuario->update($request->all());

            return response()->json(['error' => false]);

        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 500);
        }
    }

    public function alterarPerfil(Request $request, $id)
    {
        try {
            if (!$id)
                throw new \Exception('Usuário inválido');

            $perfil = $request->input('perfil');

            if(!in_array($perfil, ['S', 'M'])) {
                throw new \Exception('Perfil enviado não pode ser atribuído.');
            }

            $user = Usuario::find($id);
            $user->perfil = strtoupper($perfil);
            $user->save();

            return response()->json(['error' => false]);

        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 500);
        }
    }

    public function show(Request $request, $id)
    {
        try {
            // Usuário logado só pode ver o próprio perfil, exceto admin/síndico
            $usuarioLogado = $this->usuario;
            if (!$usuarioLogado || ($usuarioLogado->id != $id && !$usuarioLogado->isAdmin() && !$usuarioLogado->isSindico())) {
                return response()->json(['error' => true, 'msg' => 'Não autorizado a visualizar este perfil.'], 403);
            }

            $user = Usuario::select(
                'id', 'nome', 'email', 'unidade', 'bloco', 'perfil', 'condominio_id', 'cpf_cnpj', 'email_boletos',
                'email_documentos', 'email_reservas'
            )
            ->where('id', $id)
            ->first();

            if(!$user)
                throw new \Exception('Usuário inválido');

            $user = $user->toArray();
            $user['condominioId'] = $user['condominio_id'];
            $user['cpf_cnpj'] = preg_replace("/[^0-9]/", "", $user['cpf_cnpj']);
            $user['email_boletos'] = $user['email_boletos'] === '1';
            $user['email_documentos'] = $user['email_documentos'] === '1';
            $user['email_reservas'] = $user['email_reservas'] === '1';
            unset($user['condominio_id']);

            return response()->json($user);
        } catch (\Exception $e) {
            return response()->json(['msg' => $e->getMessage()], 500);
        }
    }

    public function esqueciMinhaSenha(Request $request)
    {
        try {
            $user = Usuario::where('email', $request->input('email'))->first();

            if(!$user)
                throw new \Exception('Cadastro não existente.');

            $user->reset_senha = md5(time() . rand());
            $user->save();

            // enviar email
            $this->enviarEmailResetSenha($request->input('email'), $user);

            return response()->json(['error' => false]);
        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 500);
        }
    }

    public function enviarEmailResetSenha($email, Usuario $usuario)
    {
        try {
            Mail::send('emails.reset_senha', ['usuario' => $usuario], function($msg) use ($email) {
                $msg
                    ->to([$email])
                    ->subject(env('NOME_SISTEMA') . ' - Reset de senha');
            });

        } catch (\Exception $e) {
            dd($e->getMessage());
        }
    }

    public function validarKeyResetSenha(Request $request)
    {
        try {
            $user = Usuario::where('reset_senha', $request->input('key'))->first();

            if(!$user)
                throw new \Exception('Solicitação inválida.');

            return response()->json(['error' => false]);
        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 500);
        }
    }

    public function gerarNovaSenha(Request $request)
    {
        try {
            $user = Usuario::where('email', $request->input('email'))->first();

            if(!$user)
                throw new \Exception('Email inválido.');

            $user->senha = Hash::make($request->input('senha'));
            $user->reset_senha = null;
            $user->save();

            return response()->json(['error' => false]);
        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 500);
        }
    }

    public function trocarSenha(Request $request)
    {
        try {
            $token = $request->header('Authorization-Key') ?? $request->bearerToken();
            $user = Usuario::where('api_token', $token)->first();

            if(!$user) {
                throw new \Exception('Usuário inválido ou inexistente.');
            }

            if (!Hash::check($request->input('senhaAtual'), $user->senha)) {
                throw new \Exception('Senha informada diferente da atual.');
            }

            $user->senha = Hash::make($request->input('novaSenha'));
            $user->save();

            return response()->json(['msg' => 'Senha alterada com sucesso.']);
        } catch (\Exception $e) {
            return response()->json(['msg' => $e->getMessage()], 400);
        }
    }

    public function preImportar(Request $request)
    {
        try {
            $usuarios = [];

            if(!is_null($request->file('files'))) {
                $usuarios = Usuario::preImportarArquivoTemplate($request->file('files'));
            }

            if(!is_null($request->file('filesAdcwin'))) {
                $usuarios = Usuario::preImportarArquivoAdcwin($request->file('filesAdcwin'));
            }

            return response()->json($usuarios);
        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 500);
        }
    }

    public function getCondominiosUsuario(Request $request)
    {
        try {
            $condominiosIds = Usuario::getCondominiosByToken($this->authorizationKey);
            $condominios = Condominio::whereIn('id', $condominiosIds)
                ->select('id', 'nome')
                ->orderbY('nome')
                ->get();

            return response()->json(['error' => false, 'condominios' => $condominios]);

        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 500);
        }
    }

    public function getCondominiosByEmpresaUsuario(Request $request)
    {
        try {
            $condominios = Condominio::where('empresa_id', $this->empresaId)
                ->select('id', 'nome')
                ->orderbY('nome')
                ->get();

            return response()->json($condominios);

        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 500);
        }
    }

    public function importar()
    {
        try {
            //DB::beginTransaction();
            $usuarios = json_decode(file_get_contents('php://input'), true);

            DB::transaction(function() use ($usuarios) {
                foreach ($usuarios as $i => $u) {
                    /**
                     * Um login é identificado por email, bloco, unidade e condomínio
                     * É possível ter o mesmo email para várias unidades
                     */
                    $entity = Usuario::where([
                        'condominio_id' => $u['condominio_id'],
                        //'bloco' => $u['bloco'],
                        'unidade' => $u['unidade'],
                        'email' => $u['email']
                    ])->first();

                    if (!$entity) {
                        $entity = new Usuario;
                        $entity->condominio_id = $u['condominio_id'];
                        $entity->nome = $u['nome'];
                        //$entity->bloco = $u['bloco'];
                        $entity->unidade = $u['unidade'];
                        $entity->email = $u['email'];
                        $entity->senha = Hash::make($u['senha']);
                        $entity->perfil = 'M';
                        $entity->cpf_cnpj = '00000000000';
                    }

                    if(!empty($u['cpfCnpj'])) {
                        $entity->cpf_cnpj = $u['cpfCnpj'];
                    }

                    $entity->save();
                }
            });

            /*$save = [];
            $sql = Usuario::insertOrUpdate($save);
            DB::statement($sql);
            DB::commit();*/

            return response()->json(['error' => false]);
        } catch (\Exception $e) {
            DB::rollback();
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 500);
        }
    }

    public function gerarSenha(Request $r, $senha)
    {
        return response()->json(['senha' => Hash::make($senha)]);
    }

    public function delete($id)
    {
        $entity = Usuario::find($id);
        $entity->delete();
        return response()->json(['error' => false]);
    }

    public function trocarUnidade(Request $r)
    {
        try {
            $unidade = $r->input('unidade');

            if(!$r->input('unidade')) {
                throw new \Exception('Unidade não informada.');
            }

            $novaUnidade = Usuario::where('id', $unidade)
                ->where('email', $this->usuario->email)
                ->first();

            if(!$novaUnidade)
                throw new \Exception('Ungupidade inválida.');

            $dataValidade = new \DateTime;

            $apiToken = Str::random(60);
            $dataValidade->modify('+' . env('API_TOKEN_VALIDADE') . ' minutes');

            // Logando o usuário novo
            Usuario::find($novaUnidade->id)->update([
                'api_token' => $apiToken,
                'api_token_validade' => $dataValidade
            ]);

            $novaUnidade = Usuario::find($novaUnidade->id);

            // Deslogando quem estava logado
            /*Usuario::find($this->usuario->id)->update([
                'api_token' => null,
                'api_token_validade' => null
            ]);*/

            return response()->json(Usuario::getUsuarioReturn($novaUnidade));
        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 500);
        }
    }

    public function contato(Request $r)
    {
        try {
            $assunto = $r->input('assunto');
            $mensagem = $r->input('mensagem');

            if(!$assunto) {
                throw new \Exception('O campo [assunto] é obrigatório.');
            }

            if(!$mensagem) {
                throw new \Exception('O campo [mensagem] é obrigatório.');
            }

            $html = View::make('usuarios.contato', [
                'usuario'   => $this->usuario,
                'assunto'   => $assunto,
                'mensagem'  => $mensagem
            ])->render();

            $emails = SindicoCondominios::getEmailsSindicos($this->usuario->condominio->id);
            $emails[] = $this->usuario->email;
            $emails = array_unique($emails);

            $data = [
                'emails' => $emails,
                'assunto' => "Contato via site - {$this->usuario->nome} - {$this->usuario->condominio->nome}",
                'html' => $html,
                'channel' => 'santel-contato',
                'responderPara' => $this->usuario->email,
                'responderParaNome' => $this->usuario->nome,
            ];

            if(!\App\Http\Mail\Mail::send($data)) {
                throw new \Exception('Falha ao enviar email.');
            }

            return response()->json(['error' => false]);
        } catch(\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 500);
        }
    }

    public function atualizacaoCadastral(Request $r)
    {
        try {
            $usuario = Usuario::find($this->usuario->id);

            $usuario->atualizacao_cadastral = $r->all();
            $usuario->save();

            $result = Usuario::enviarEmailAtualizacaoCadastral($this->usuario->condominio_id, $this->usuario, $r->all());

            return response()->json(json_decode($result, true));
        } catch(\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 500);
        }
    }

    public function getAtualizacaoCadastral()
    {
        try {
            $usuario = Usuario::find($this->usuario->id);

            return response()->json($usuario->atualizacao_cadastral);
        } catch(\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 500);
        }
    }
}
