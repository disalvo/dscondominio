<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Http\Mail\ElasticEmail;
use App\Models\Condominio;
use App\Models\Documento;
use App\Models\Recurso;
use App\Models\Reserva;
use App\Models\SindicoCondominios;
use App\Models\TipoDocumento;
use App\Models\Usuario;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\View;


class ReservasController extends Controller
{

    public function __construct()
    {
        parent::__construct();

        $this->middleware('auth:api');
    }

    public function index()
    {
        return response()->json(Reserva::getReservasMorador($this->usuario->id));
    }

    public function get($id)
    {
        return response()->json(Reserva::getReserva($id));
    }

    public function listarAdm(Request $request)
    {
        if ($request->get('data')) {
            return response()->json(
                Reserva::getReservasAdm($request->get('condominio'), $request->get('data'))
            );
        }

        if ($request->get('inicio') && $request->get('fim')) {
            return response()->json(
                Reserva::getReservasAdmRangeData(
                    $request->get('condominio'),
                    $request->get('inicio'),
                    $request->get('fim')
                )
            );
        }
    }

    public function listarAguardandoVistoria(Request $request)
    {
        if (!$this->getCondominio()->isReservaVistoriaRequerida()) {
            return response()->json(['error' => 'Funcionalidade não disponível'], 403);
        }

        return response()->json(
            Reserva::getReservasAguardandoVistoria(
                $this->getCondominio()->id,
            )
        );
    }

    public function buscarDatasIndisponiveis(Request $request)
    {
        try {
            if(is_null($request->get('recurso')))
                throw new \Exception('Recurso não informado.');

            if(is_null($request->get('data')))
                throw new \Exception('Data não informada.');

            $dataInicial = new \DateTime();

            $entity = Reserva::whereIn('status', ['C', 'P'])
                ->where('recurso_id', $request->get('recurso'))
                ->where('data', '>=', $dataInicial->format('Y-m-01'))
                //->where('data', '<=', $dataFinal->format('Y-m-d'))
                ->select('data', DB::raw('TIME_FORMAT(horario, "%H:%i") as horario'))
                ->get();

            $datas = [];

            foreach($entity as $e) {
                $datas[] = $e->data . ' ' . (!is_null($e->horario) ? $e->horario : '00:00');
            }

            return response()->json($datas);

        } catch (\Exception $e) {
            return response()->json(['msg' => $e->getMessage()]);
        }
    }

    public function buscarReservasPendentes(Request $request)
    {
        try {
            if(is_null($request->get('usuario')))
                throw new \Exception('Usuário não informado.');

            return response()->json([
                'error' => false,
                'result' => Reserva::getReservasPendentes($request->get('usuario'))
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'error' => true,
                'msg' => $e->getMessage()
            ]);
        }
    }

    public function buscarReservasMorador(Request $request)
    {
        try {
            if(is_null($request->get('usuario')))
                throw new \Exception('Usuário não informado.');

            $reservas = Reserva::getReservasMorador($request->get('usuario'));

            return response()->json([
                'error' => false,
                'result' => $reservas
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'error' => true,
                'msg' => $e->getMessage()
            ]);
        }
    }

    public function create(Request $request)
    {
        try {
            $recurso = Recurso::find($request->get('recurso_id'));
            $data = new \DateTime($request->get('data'));

            if(!$request->get('recurso_id')) {
                throw new \Exception('Favor enviar a informação do recurso.');
            }

            if(!$data) {
                throw new \Exception('Favor enviar a informação da data.');
            }

            $dataRaw = $request->get('data');
            if (!$dataRaw || !\DateTime::createFromFormat('Y-m-d', $dataRaw)) {
                throw new \Exception('Data informada é inválida. Utilize o formato YYYY-MM-DD.');
            }

            $hoje = (new \DateTime())->setTime(0, 0);
            $dataReserva = (clone $data)->setTime(0, 0);

            if ($dataReserva < $hoje) {
                throw new \Exception('Não é permitido reservar em datas passadas.');
            }

            

            if($recurso->agendamento === 'horario' && !$request->get('horario')) {
                throw new \Exception('Favor enviar a informação do horario.');
            }

            // verifica se já existe uma reserva semelhante pendente ou confirmada
            $existeReserva = Reserva::where('recurso_id', $request->get('recurso'))
                ->where('data', $request->get('data'))
                ->whereIn('status', ['P', 'C']);

            if($recurso->agendamento === 'horario') {
                $existeReserva->where('horario', $request->get('horario'));
            }

            $existeReserva = $existeReserva->get();

            if ($existeReserva->count() > 0) {
                throw new \Exception('Já existe reserva solicitada ou confirmada. Favor, selecione uma outra data.');
            }

            $solicitante = $this->usuario->id;
            $unidade = $this->usuario->id;

            /**
             * Se o usuario for Zelador ou Adm
             */
            if(in_array($this->usuario->perfil, ['A', 'Z'])) {
                if(!$request->get('solicitante')) {
                    throw new \Exception('Favor enviar a informação da unidade.');
                }

                $unidade = $request->get('solicitante');
            }

            // Bloqueio de reserva acima de X dias
            if($recurso->condominio->isBloquearDataAcimaDias()) {
                $qttDias = $recurso->condominio->getQttBloquearDias();

                $hoje = new \DateTime();
                $hoje->setTime(0, 0);
                $diff  = (int) $data->diff($hoje)->format('%a');
                if ($diff > $qttDias) {
                    throw new \Exception('A data solicitada é superior ao limite permitido('.$qttDias.' dias). Favor selecione uma data menor do que este limite.');
                }
            }

            if ($recurso->isReservaLimitarQtde() && !Reserva::validarQtde($recurso, $data)) {
                throw new \Exception('Já foi realizado o número máximo de reservas neste período.');
            }

            /*if (Reserva::existeReservaEmAberto($unidade,$request->get('recurso'), $request->get('data'), $request->get('horario'))) {
                throw new \Exception('Já existe uma reserva em andamento. Favor aguardar a utilização para ser possível efetuar nova reserva.');
            }*/
            $confirmacaoAutomatica = $recurso->isReservaConfirmacaoAutomatica();

            $r = new Reserva();
            $r->data = $request->get('data');
            $r->recurso_id = $request->get('recurso_id');
            $r->solicitante_id = $solicitante;
            $r->unidade_id = $unidade;
            $r->status = ($confirmacaoAutomatica)
                ? Reserva::STATUS_CONFIRMADA
                : Reserva::STATUS_PENDENTE;

            if($recurso->agendamento === 'horario') {
                $r->horario = $request->get('horario');
            }

            $r->save();

            $this->enviarEmailReserva($r);
            $this->enviarEmailDetalhesReserva($r);

            return response()->json(['msg' => 'Reserva solicitada e aguardando aprovação. Você será notificado(a) por email.']);
        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 400);
        }
    }

    /**
     * Envia email com detalhes da reserva para administradores e síndicos
     *
     * @param Reserva $reserva
     * @return bool|\Illuminate\Http\JsonResponse
     */
    public function enviarEmailReserva(Reserva $reserva)
    {
        try {
            $recurso = Recurso::find($reserva->recurso_id);
            $condominio = Condominio::find($recurso->condominio_id);
            $usuario = Usuario::find($reserva->unidade_id);

            $emailSindico = array_merge(
                Reserva::getEmailsNotificacaoSindico($recurso),
                Reserva::getEmailsNotificacaoZelador($recurso)
            );

            $data = new \DateTime($reserva->data);
            $reserva->data = $data->format('d/m/Y');

            $html = View::make('emails.reserva', [
                'reserva' => $reserva,
                'recurso' => $recurso,
                'condominio' => $condominio,
                'solicitante' => $usuario
            ])->render();

            $data = [
                'emails' => array_unique($emailSindico),
                'assunto' => $condominio->nome . ' - Solicitação Reserva',
                'html' => $html,
                'channel' => 'santel-reservas',
            ];

            if(!\App\Http\Mail\Mail::send($data)) {
                throw new \Exception('Falha ao enviar email.');
            }

            return true;
        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 422);
        }
    }

    /**
     * Envia email com detalhes da reserva para o morador que a solicitou
     *
     * @param Reserva $reserva
     * @return bool
     */
    public function enviarEmailDetalhesReserva(Reserva $reserva)
    {
        try {
            $recurso = Recurso::find($reserva->recurso_id);
            $condominio = Condominio::find($recurso->condominio_id);
            $usuario = Usuario::find($reserva->unidade_id);

            $termoCompromisso = false;
            $filename = null;
            $fileNameWithFullPath = null;
            // buscando o termo de compromisso
            if ($recurso->termo_compromisso_id) {
                $termoCompromisso = Documento::find($recurso->termo_compromisso_id);
                if ($termoCompromisso instanceof Documento) {
                    $termoCompromisso = $termoCompromisso->toArray();

                    $filename = $termoCompromisso['titulo'];
                    $fileNameWithFullPath = base_path() . '/' . $termoCompromisso['download'];
                }
            }

            $emails = array_unique(
                array_merge(
                    [$usuario->email],
                    Reserva::getEmailsNotificacaoSindico($recurso)
                )
            );

            try {
                $data = new \DateTime($reserva->data);
            } catch (\Exception $e) {
                $data = \DateTime::createFromFormat('d/m/Y', $reserva->data);
            }

            $reserva->data = $data->format('d/m/Y');

            $assunto = $condominio->nome . ' - Detalhes da Reserva - ' . $reserva->data;

            $html = View::make('emails.detalhes_reserva', [
                'reserva' => $reserva,
                'recurso' => $recurso,
                'condominio' => $condominio,
                'solicitante' => $usuario,
                'termoCompromisso' => $termoCompromisso
            ])->render();

            $data = [
                'emails'    => $emails,
                'assunto'   => $assunto,
                'html'      => $html,
                'channel'   => 'santel-reservas',
            ];

            if(!\App\Http\Mail\Mail::send($data)) {
                throw new \Exception('Falha ao enviar email.');
            }

            return true;
        }
        catch(\Exception $e)
        {
            Log::error("{$e->getFile()}:{$e->getLine()} - {$e->getMessage()}");
            return false;
        }
    }

    public function update($id, Request $request)
    {
        $entity = Reserva::find($id);

        $entity = Reserva::setFields($entity, $request->all());
        $entity->save();

        if($entity->status === 'C')
            $this->enviarEmailConfirmacaoReserva($entity);

        if($entity->status === 'R')
            $this->enviarEmailCancelamentoReserva($entity);

        return response()->json(['error' => false]);
    }

    public function enviarEmailConfirmacaoReserva(Reserva $reserva)
    {
        try {
            $recurso = Recurso::find($reserva->recurso_id);
            $condominio = Condominio::find($recurso->condominio_id);
            $usuario = Usuario::find($reserva->unidade_id);

            $termoCompromisso = false;
            // buscando o termo de compromisso
            if ($recurso->termo_compromisso_id) {
                $termoCompromisso = Documento::find($recurso->termo_compromisso_id);
                if ($termoCompromisso instanceof Documento) {
                    $termoCompromisso = str_replace('public', '', $termoCompromisso->download);
                }
            }

            $data = new \DateTime($reserva->data);
            $reserva->data = $data->format('d/m/Y');

            $emails = array_unique(
                array_merge(
                    [$usuario->email],
                    Reserva::getEmailsNotificacaoSindico($recurso)
                )
            );

            $assunto = $condominio->nome . ' - Confirmação de Reserva - ' . $reserva->data;

            $html = View::make('emails.confirmacao_reserva', [
                'reserva' => $reserva,
                'recurso' => $recurso,
                'condominio' => $condominio,
                'solicitante' => $usuario,
                'termoCompromisso' => $termoCompromisso
            ])->render();

            $data = [
                'emails'    => $emails,
                'assunto'   => $assunto,
                'html'      => $html,
                'channel'   => 'santel-reservas',
            ];

            if(!\App\Http\Mail\Mail::send($data)) {
                throw new \Exception('Falha ao enviar email.');
            }

            return true;
        }
        catch(\Exception $e)
        {
            Log::error("{$e->getFile()}:{$e->getLine()} - {$e->getMessage()}");
            return false;
        }
    }

    public function enviarEmailCancelamentoReserva(Reserva $reserva)
    {
        try {
            $recurso = Recurso::find($reserva->recurso_id);
            $condominio = Condominio::find($recurso->condominio_id);
            $usuario = Usuario::find($reserva->unidade_id);

            $data = new \DateTime($reserva->data);
            $reserva->data = $data->format('d/m/Y');

            $emails = array_unique(
                array_merge(
                    [$usuario->email],
                    Reserva::getEmailsNotificacaoSindico($recurso)
                )
            );

            $html = View::make('emails.cancelamento_reserva', [
                'reserva' => $reserva,
                'recurso' => $recurso,
                'condominio' => $condominio,
                'solicitante' => $usuario
            ])->render();

            $data = [
                'emails'    => $emails,
                'assunto'   => $condominio->nome . ' - Cancelamento de Reserva',
                'html'      => $html,
                'channel'   => 'santel-reservas',
            ];

            if(!\App\Http\Mail\Mail::send($data)) {
                throw new \Exception('Falha ao enviar email.');
            }

            return true;
        } catch (\Exception $e) {
            Log::error("{$e->getFile()}:{$e->getLine()} - {$e->getMessage()}");
            return false;
        }
    }

    public function getUnidadesParaReservas(Request $request)
    {
        try {
            /*
             * Verifica se o usuário é zelador. Somente o perfil zelador tem acesso a essa funcionalidade,
             * para obter a lista de unidades
             */
            $perfil = $this->usuario->perfil;

            if(!in_array($perfil, ['A', 'Z', 'S'])) {
                throw new \Exception('Este perfil de usuário não pode ter acesso a esta funcionalidade.');
            }

            if($perfil === 'Z' && !$this->usuario->condominio_id) {
                throw new \Exception('Problema no cadastro desse usuário(Perfil Zelador), condomínio não encontrado.');
            }

            $condominioId = ($perfil === 'A')
                ? $request->get('condominio')
                : $this->usuario->condominio_id;

            $usuarios = Usuario::getUnidadesParaReservas($condominioId);
            return response()->json($usuarios);
        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 500);
        }
    }

    public function setup(Request $request)
    {
        try {
            $data = [
                'solicitarAceite' => false,
            ];

            $perfil = $this->usuario->perfil;

            if(in_array($perfil, ['M', 'Z'])) {
                $condominio = Condominio::find($this->usuario->condominio_id);
                $data['solicitarAceite'] = array_key_exists('reservasSolicitarAceite', $condominio->config)
                    ? $condominio->config['reservasSolicitarAceite']
                    : false;
            }

            return response()->json($data);
        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 500);
        }
    }

    public function enviarMensagem(Request $request)
    {
        try {
            if(!$request->get('reservaId')) {
                throw new \Exception('ID da reserve deve ser informado.');
            }

            if(!$request->get('mensagem')) {
                throw new \Exception('Mensagem deve ser informada.');
            }

            $reserva = Reserva::find($request->get('reservaId'));
            $recurso = $reserva->recurso;
            $condominio = Condominio::find($recurso->condominio_id);
            $usuario = Usuario::find($reserva->unidade_id);

            $data = new \DateTime($reserva->data);
            $reserva->data = $data->format('d/m/Y');
            $mensagem = $request->get('mensagem');

            $emails = array_unique(array_merge([$usuario->email], SindicoCondominios::getEmailsSindicos($recurso->condominio_id)));

            $html = View::make('emails.mensagem_reserva', [
                'reserva' => $reserva,
                'status' => Reserva::getStatus($reserva->status),
                'recurso' => $recurso,
                'condominio' => $condominio,
                'solicitante' => $usuario,
                'mensagem' => $mensagem
            ])->render();

            $data = [
                'emails' => $emails,
                'assunto' => "{$condominio->nome} - Reserva {$reserva->data} {$recurso->nome} - Nova mensagem",
                'html' => $html,
                'channel' => 'santel-reservas',
                'responderPara' => $emails,
            ];

            if(!\App\Http\Mail\Mail::send($data)) {
                throw new \Exception('Falha ao enviar email.');
            }

            return response()->json(['error' => false]);
        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 422);
        }
    }

    public function enviarVistoria(Request $request)
    {
        try {
            if(!$request->get('reservaId')) {
                throw new \Exception('ID da reserve deve ser informada.');
            }

            if(!$request->get('situacao')) {
                throw new \Exception('Situação deve ser informada.');
            }

            $reservaId = $request->get('reservaId');
            $situacao = $request->get('situacao');

            if($situacao === Reserva::STATUS_VISTORIA_NAO_CONFORMIDADE && !$request->get('observacao')) {
                throw new \Exception('Observação deve ser informada.');
            }

            $observacao = $request->get('observacao');

            $reserva = Reserva::find($reservaId);
            $recurso = $reserva->recurso;
            $condominio = Condominio::find($recurso->condominio_id);
            $usuario = $this->getUsuario();
            $solicitante = Usuario::find($reserva->unidade_id);
            $reservaData = new \DateTime($reserva->data);

            $reserva->vistoria_status = $situacao;
            $reserva->vistoria_responsavel = $usuario->id;
            $reserva->vistoria_data = new \DateTime();

            if (!empty($observacao) && strlen($observacao) > 0)
                $reserva->vistoria_observacao = $observacao;

            $reserva->save();

            $emails = array_unique(
                array_merge(
                    [$usuario->email, $solicitante->email],
                    SindicoCondominios::getEmailsSindicos($recurso->condominio_id)
                ),
            );

            $html = View::make('emails.vistoria_reserva', [
                'reserva' => $reserva,
                'statusVistoria' => Reserva::getStatusVistoria($reserva->vistoria_status),
                'recurso' => $recurso,
                'condominio' => $condominio,
                'solicitante' => $solicitante,
                'observacao' => $observacao
            ])->render();

            $data = [
                'emails' => $emails,
                'assunto' => "{$condominio->nome} - Reserva {$reservaData->format('d/m/Y')} {$recurso->nome} - Vistoria realizada",
                'html' => $html,
                'channel' => 'santel-reservas'
            ];

            if(!\App\Http\Mail\Mail::send($data)) {
                throw new \Exception('Falha ao enviar email.');
            }

            return response()->json(['error' => false]);
        } catch (\Exception $e) {
            return response()->json(['error' => true, 'msg' => $e->getMessage()], 422);
        }
    }
}
