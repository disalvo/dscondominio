<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Condominio;
use App\Models\Ocorrencia;
use App\Models\OcorrenciaArquivo;
use App\Models\OcorrenciaAtualizacao;
use App\Models\Usuario;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\View;


class OcorrenciasController extends Controller {


    public function __construct()
    {
        $this->middleware('auth');

        parent::__construct();
    }

    public function index(Request $request)
    {
        $search = $request->get('search');
        $tipo = $request->get('tipo');

        if($this->usuario->isMorador()) {
            return response()->json([
                'error' => false,
                'result' => Ocorrencia::getOcorrenciasMorador($this->usuario)
            ]);
        }

        $condominios = ($this->usuario->isZelador() || $this->usuario->isPortaria() || $this->usuario->isSindico())
            ? [$this->usuario->condominio_id]
            : Usuario::getCondominiosUsuarioToken($request->header('Authorization-Key'));

        return response()->json([
            'error' => false,
            'result' => Ocorrencia::getOcorrenciasAdmin($condominios, $tipo, $search)
        ]);
    }

    public function create(Request $request)
    {
        try {
            $this->validaForm($request);

            $condominioId = $this->usuario->condominio_id ?? $request->get('condominio');

            $condominio = Condominio::find($condominioId);

            // checar se usuário pertence ao condomínio
            if ($request->get('unidade')) {
                $unidade = $request->get('unidade');
                $usuario = Usuario::where('id', $unidade)
                    ->where('condominio_id', $condominioId)
                    ->first();

                if (!$usuario) {
                    throw new \Exception('Unidade inválida.');
                }
            }


            if ($request->get('tipo') === Ocorrencia::TIPO_CORRESPONDENCIA) {
                $e = Ocorrencia::createFromCorrespondencia($request->all(), $condominio);
            }

            if ($request->get('tipo') === Ocorrencia::TIPO_OCORRENCIA) {
                $e = Ocorrencia::createFromOcorrencia($request->all(), $condominio);
                $e->usuario_id = $this->usuario->id;
            }

            $e->save();

            $e->codigo = Ocorrencia::gerarCodigo($e);
            $e->save();

            $this->enviarEmailNovaOcorrencia($e);

            return response()->json($e);
        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 422);
        }
    }

    /**
     * @throws \Exception
     */
    public function alterarStatus(Request $request)
    {
        try {
            $entity = Ocorrencia::find($request->get('id'));
            $entity->status = $request->get('status');
            $entity->save();

            $descricao = 'Alterou ocorrência para o status ' . Ocorrencia::getStatusLabel($entity->status);

            OcorrenciaAtualizacao::criarAtualizacao($entity, $this->usuario->id, $descricao);

            // enviar email com uma cópia da ocorrência
            $this->enviarEmailStatusAlterado($entity);


            return response()->json();
        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 422);
        }
    }

    public function get($codigo)
    {
        try {
            $usuario = $this->getUsuario();

            $ocorrencia = Ocorrencia::where('codigo', $codigo)
                ->with('condominio', 'usuario')
                ->first();

            if (
                $this->usuario->perfil === 'M'
                && !Ocorrencia::moradorPodeVisualizar($ocorrencia, $usuario)) {
                throw new \Exception('Ocorrência inválida ou acesso não autorizado.');
            }

            $ocorrencia->canChangeToResolvida = Ocorrencia::podeAlterarParaResolvido($ocorrencia, $usuario);
            $ocorrencia->morador = Ocorrencia::getMorador($ocorrencia);

            return response()->json([
                'error' => false,
                'ocorrencia' => $ocorrencia->toArray(),
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => true,
                'message' => $e->getMessage()
            ], 500);
        }
    }

    private function validaForm(Request $request)
    {
        if(!$request->get('tipo')) {
            throw new \Exception('Tipo é obrigatório.');
        }

        if(!$request->get('data')) {
            throw new \Exception('Data é obrigatória.');
        }

        $data = \DateTime::createFromFormat('d/m/Y', $request->get('data'));

        if(!$data) {
            throw new \Exception('Data inválida.');
        }

        if(!$request->get('descricao')) {
            throw new \Exception('Descrição é obrigatória.');
        }

        if ($request->get('tipo') === Ocorrencia::TIPO_CORRESPONDENCIA) {
            if(!$request->get('unidade')) {
                throw new \Exception('Unidade é obrigatória.');
            }
        }

        if ($request->get('tipo') === Ocorrencia::TIPO_OCORRENCIA) {
            if (!$request->get('titulo')) {
                throw new \Exception('Título é obrigatório.');
            }

            if (!$request->get('status')) {
                throw new \Exception('Status é obrigatório.');
            }

            if ($request->get('status') === 'resolvida') {
                throw new \Exception('Status inválido.');
            }
        }
    }

    public function getStatus()
    {
        $status = [
            ['id' => 'aberta', 'label' => 'Aberta'],
            ['id' => 'analise', 'label' => 'Em análise'],
            ['id' => 'execucao', 'label' => 'Em execução'],
            ['id' => 'aguardando_orcamento', 'label' => 'Aguardando orçamento'],
            ['id' => 'resolvida', 'label' => 'Resolvida'],
        ];

        return response()->json([
            'error' => false,
            'status' => $status,
        ]);
    }

    public function upload(Request $request)
    {
        try {
            $file = $request->file('files');
            $ocorrenciaId = $request->get('ocorrenciaId');

            if(is_null($file))
                throw new \Exception('Nenhum arquivo enviado');

            OcorrenciaArquivo::upload($file, $ocorrenciaId);

            return response()->json(['msg' => 'Arquivos importados com sucesso.']);
        } catch (\Exception $e) {
            return response()->json(['msg' => $e->getMessage()], 500);

        }
    }

    public function getAnexos(Request $request, int $id)
    {
        try {
            $arquivos = OcorrenciaArquivo::where('ocorrencia_id', $id)->get();
            $retorno = [];

            foreach($arquivos as $arquivo) {
                $condominioId = $arquivo->ocorrencia->condominio_id;
                $hash = $arquivo->arquivo->hash;
                $ext = $arquivo->arquivo->extensao;
                $retorno[] = 'documentos/'. md5($condominioId)."/{$hash}.{$ext}";
            }

            return response()->json(['data' => $retorno]);
        } catch (\Exception $e) {
            return response()->json(['msg' => $e->getMessage()], 500);

        }
    }

    public function enviarEmailNovaOcorrencia(Ocorrencia $ocorrencia)
    {
        if ($ocorrencia->tipo === Ocorrencia::TIPO_CORRESPONDENCIA) {
            return $this->enviarEmailOcorrenciaCorrespondencia($ocorrencia);
        }

        $condominio = $ocorrencia->condominio;
        $usuario = $ocorrencia->usuario;

        $emails = Condominio::getEmailNotificacao($condominio);

        $html = View::make('emails.ocorrencia', [
            'ocorrencia' => $ocorrencia,
            'data' => $ocorrencia->data->format('d/m/Y'),
            'condominio' => $condominio,
            'morador' => $usuario
        ])->render();

        $data = [
            'emails' => array_unique($emails),
            'assunto' => $condominio->nome . ' - Nova ocorrência',
            'html' => $html,
            'channel' => 'santel-ocorrencias',
        ];

        if (!\App\Http\Mail\Mail::send($data)) {
            throw new \Exception('Falha ao enviar email.');
        }

        return true;
    }

    public function enviarEmailOcorrenciaCorrespondencia(Ocorrencia $ocorrencia)
    {
        $condominio = $ocorrencia->condominio;
        $usuario = $ocorrencia->usuario;

        $html = View::make('emails.ocorrencia-correspondencia', [
            'ocorrencia' => $ocorrencia,
            'data' => $ocorrencia->data->format('d/m/Y'),
            'condominio' => $condominio,
            'morador' => $usuario
        ])->render();

        $data = [
            'emails' => [$usuario->email],
            'assunto' => $ocorrencia->titulo,
            'html' => $html,
            'channel' => 'santel-ocorrencias',
        ];

        if (!\App\Http\Mail\Mail::send($data)) {
            throw new \Exception('Falha ao enviar email.');
        }

        return true;
    }

    public function enviarEmailStatusAlterado(Ocorrencia $ocorrencia)
    {
        $condominio = $ocorrencia->condominio;
        $usuario = $ocorrencia->usuario;

        $emails = Condominio::getEmailNotificacao($condominio);
        $emails = array_merge($emails, [$usuario->email]);

        $html = View::make('emails.ocorrencia_status_alterado', [
            'codigo' => $ocorrencia->codigo,
            'status' => Ocorrencia::getStatusLabel($ocorrencia->status),
        ])->render();

        $data = [
            'emails' => array_unique($emails),
            'assunto' => $condominio->nome.' - Ocorrência '.$ocorrencia->codigo.' teve seu status alterado',
            'html' => $html,
            'channel' => 'santel-ocorrencias',
        ];

        if (!\App\Http\Mail\Mail::send($data)) {
            throw new \Exception('Falha ao enviar email.');
        }

        return true;
    }

    public function getUnidades(Request $request)
    {
        try {
            $perfil = $this->usuario->perfil;

            if($perfil === Usuario::PERFIL_MORADOR) {
                throw new \Exception('Este perfil de usuário não pode ter acesso a esta funcionalidade.');
            }

            if($perfil === 'Z' && !$this->usuario->condominio_id) {
                throw new \Exception('Problema no cadastro desse usuário(Perfil Zelador), condomínio não encontrado.');
            }

            $condominioId = ($perfil === Usuario::PERFIL_ADMINISTRADOR)
                ? $request->get('condominio')
                : $this->usuario->condominio_id;

            return response()->json(Usuario::getUnidades($condominioId));
        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 500);
        }
    }
}