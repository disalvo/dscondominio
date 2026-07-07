<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class Reserva extends BaseModel
{
    const STATUS_PENDENTE = 'P';
    const STATUS_CONFIRMADA = 'C';
    const STATUS_CANCELADA = 'R';

    const STATUS_VISTORIA_EM_CONFORMIDADE = 'EM_CONFORMIDADE';
    const STATUS_VISTORIA_NAO_CONFORMIDADE = 'NAO_CONFORMIDADE';

    protected $table = 'reservas';

    protected $fillable = [
        'id',
        'recurso_id',
        'solicitante_id',
        'unidade_id',
        'data',
        'horario',
        'data_confirmacao',
        'responsavel_confirmacao',
        'data_cancelamento',
        'obs_cancelamento',
        'responsavel_cancelamento',
        'status',
        'vistoria_status',
        'vistoria_responsavel',
        'vistoria_data',
        'vistoria_observacao',
    ];

    public function recurso()
    {
        return $this->belongsTo(Recurso::class);
    }

    public static function podeCancelar($r)
    {
        // Permitido o cancelamento no dia anterior a data da reserva
        $hoje = new \DateTime();
        $hoje->setTime(0, 0);

        $dataPermitida = new \DateTime($r->data);
        $dataPermitida->modify('-2 day');

        return ($dataPermitida >= $hoje && $r->status !== self::STATUS_CANCELADA);
    }

    /**
     * @param $usuarioId
     * @return mixed
     */
    public static function getReservasPendentes($usuarioId)
    {
        $condominiosUsuario = Usuario::getCondominiosUsuarios($usuarioId);

        return DB::table('reservas')
            ->join('recursos', 'recursos.id', '=', 'reservas.recurso_id')
            ->join('usuarios', 'usuarios.id', '=', 'reservas.unidade_id')
            ->join('condominios', 'condominios.id', '=', 'recursos.condominio_id')
            ->where('reservas.status', 'P')
            ->whereIn('condominios.id', $condominiosUsuario)
            ->select('reservas.id', DB::raw('DATE_FORMAT(reservas.data, "%d/%m/%Y") as data'), DB::raw('DATE_FORMAT(reservas.created_at, "%d/%m/%Y %H:%i") as solicitado_em'),  DB::raw('TIME_FORMAT(reservas.horario, "%H:%i") as horario'), 'recursos.nome as recurso', 'usuarios.nome as solicitante', 'usuarios.bloco', 'usuarios.unidade', 'condominios.nome as condominio', 'condominios.id as condominio_id')
            ->orderBy('reservas.data', 'desc')
            ->get();
    }

    /**
     * @param $usuarioId
     * @return mixed
     */
    public static function getReservasAdm($condominioId, $data)
    {
        $dataInicial = \DateTime::createFromFormat('d/m/Y', '01/' . $data);
        $dataInicial->setTime(0, 0, 0);

        $dataFinal = clone $dataInicial;
        $dataFinal->modify('last day of this month');

        $query = DB::table('reservas')
            ->select('reservas.id', 'reservas.data', 'reservas.horario', 'reservas.status', 'reservas.created_at', 'recursos.nome as recurso', 'usuarios.nome as solicitante', 'usuarios.unidade', 'usuarios.bloco')
            ->join('recursos', 'recursos.id', '=', 'reservas.recurso_id')
            ->join('condominios', 'condominios.id', '=', 'recursos.condominio_id')
            ->join('usuarios', 'usuarios.id', '=', 'reservas.unidade_id')
            ->where('reservas.data', '>=', $dataInicial->format('Y-m-d H:i:s'))
            ->where('reservas.data', '<=', $dataFinal->format('Y-m-d H:i:s'))
            ->where('recursos.condominio_id', $condominioId)
            ->orderBy('reservas.created_at', 'desc');

        return self::formatarReservasAdm($query->get());
    }

    public static function getReservasAdmRangeData($condominioId, $dataInicio, $dataFim)
    {
        $dataInicio = \DateTime::createFromFormat('d/m/Y', $dataInicio);
        $dataFim = \DateTime::createFromFormat('d/m/Y', $dataFim);
        $dataInicio->setTime(0, 0);
        $dataFim->setTime(0, 0);

        $query = DB::table('reservas')
            ->select('reservas.id', 'reservas.data', 'reservas.horario', 'reservas.status', 'reservas.created_at', 'recursos.nome as recurso', 'usuarios.nome as solicitante', 'usuarios.unidade', 'usuarios.bloco')
            ->join('recursos', 'recursos.id', '=', 'reservas.recurso_id')
            ->join('condominios', 'condominios.id', '=', 'recursos.condominio_id')
            ->join('usuarios', 'usuarios.id', '=', 'reservas.unidade_id')
            ->where('reservas.data', '>=', $dataInicio->format('Y-m-d H:i:s'))
            ->where('reservas.data', '<=', $dataFim->format('Y-m-d H:i:s'))
            ->where('recursos.condominio_id', $condominioId)
            ->orderBy('reservas.created_at', 'desc');

        return self::formatarReservasAdm($query->get());
    }

    /**
     * @param $usuarioId
     * @return mixed
     */
    public static function getReservasMorador($usuarioId, $limit = false)
    {
        $query =  DB::table('reservas')
            ->join('recursos', 'recursos.id', '=', 'reservas.recurso_id')
            ->where('reservas.unidade_id', $usuarioId)
            ->select('reservas.id', 'reservas.data', DB::raw('TIME_FORMAT(reservas.horario, "%H:%i") as horario'), 'reservas.status', 'reservas.created_at', 'recursos.nome as recurso')
            ->orderBy('reservas.data', 'desc');

        if($limit !== false) {
            $query = $query->limit($limit);
        }

        return self::formatarReservas($query->get());
    }

    public static function formatarReservas($reservas)
    {
        $retorno = [];

        foreach($reservas as $r) {
            $data = new \DateTime($r->data);
            $dataSolicitacao = new \DateTime($r->created_at);

            $retorno[] = [
                'id' => (int) $r->id,
                'data' => $data->format('d/m/Y'),
                'dataSolicitacao' => $dataSolicitacao->format('d/m/Y H:i'),
                'horario' => $r->horario,
                'recurso' => $r->recurso,
                'status' => $r->status,
                'statusStr' => Reserva::getStatus($r->status),
                'podeCancelar' => Reserva::podeCancelar($r),
            ];
        }

        return $retorno;
    }

    public static function formatarReservasAdm($reservas)
    {
        $retorno = [];

        foreach($reservas as $r) {
            $data = new \DateTime($r->data);
            $dataSolicitacao = new \DateTime($r->created_at);

            $retorno[] = [
                'id' => (int) $r->id,
                'data' => $data->format('d/m/Y'),
                'dataSolicitacao' => $dataSolicitacao->format('d/m/Y H:i'),
                'solicitante' => "{$r->solicitante} ($r->unidade)",
                'horario' => $r->horario,
                'recurso' => $r->recurso,
                'status' => $r->status,
                'statusStr' => Reserva::getStatus($r->status),
                'podeCancelar' => Reserva::podeCancelar($r),
            ];
        }

        return $retorno;
    }

    /**
     * @param $condominioId
     * @param \DateTime $dataInicial
     * @param \DateTime $dataFinal
     * @return mixed
     */
    public static function getReservas($condominioId, \DateTime $dataInicial, \DateTime $dataFinal)
    {
        return DB::table('reservas')
            ->select(
                DB::raw('DATE_FORMAT(reservas.data, "%d/%m/%Y") as data'),
                DB::raw('DATE_FORMAT(reservas.created_at, "%d/%m/%Y %H:%i") as solicitado_em'),
                'recursos.nome as recurso',
                'recursos.id as recurso_id',
                'usuarios.nome as solicitante',
                'usuarios.unidade'
            )
            ->join('recursos', 'recursos.id', '=', 'reservas.recurso_id')
            ->join('condominios', 'condominios.id', '=', 'recursos.condominio_id')
            ->join('usuarios', 'usuarios.id', '=', 'reservas.unidade_id')
            ->where('reservas.status', 'C')
            ->where('reservas.data', '>=', $dataInicial->format('Y-m-d H:i:s'))
            ->where('reservas.data', '<=', $dataFinal->format('Y-m-d H:i:s'))
            ->where('recursos.condominio_id', $condominioId)
            ->orderBy('reservas.data', 'asc')
            ->get();
    }

    public static function getReserva($id)
    {
        $result = DB::table('reservas')
            ->select(DB::raw('DATE_FORMAT(reservas.data, "%d/%m/%Y") as data'), DB::raw('DATE_FORMAT(reservas.created_at, "%d/%m/%Y %H:%i:%s") as solicitado_em'), DB::raw('DATE_FORMAT(reservas.data_confirmacao, "%d/%m/%Y") as data_confirmacao'), DB::raw('DATE_FORMAT(reservas.data_cancelamento, "%d/%m/%Y %H:%i") as data_cancelamento'), 'reservas.status', 'reservas.obs_cancelamento', DB::raw('UPPER(u3.nome) as responsavel_cancelamento'), 'recursos.nome as recurso', 'usuarios.nome as solicitante', 'usuarios.unidade', 'usuarios.bloco', DB::raw('UPPER(u2.nome) as responsavel_confirmacao'))
            ->join('recursos', 'recursos.id', '=', 'reservas.recurso_id')
            ->join('usuarios', 'usuarios.id', '=', 'reservas.unidade_id')
            ->leftJoin('usuarios as u2', 'u2.id', '=', 'reservas.responsavel_confirmacao')
            ->leftJoin('usuarios as u3', 'u3.id', '=', 'reservas.responsavel_cancelamento')
            ->where('reservas.id', $id)
            ->first();

        $result->statusStr = self::getStatus($result->status);

        return $result;
    }

    /**
     * @param $status
     * @return string
     */
    public static function getStatus($status)
    {
        switch ($status) {
            case 'R':
                $retorno = 'Rejeitada';
                break;
            case 'C':
                $retorno = 'Confirmada';
                break;
            default:
                $retorno = 'Pendente';
                break;
        }
        return $retorno;
    }

    /**
     * @param $status
     * @return string
     */
    public static function getStatusVistoria($status)
    {
        switch ($status) {
            case self::STATUS_VISTORIA_NAO_CONFORMIDADE:
                $retorno = 'NÃO CONFORMIDADE';
                break;
            default:
                $retorno = 'EM CONFORMIDADE';
                break;
        }
        return $retorno;
    }

    public static function getEmailsNotificacaoSindico(Recurso $recurso)
    {
        return SindicoCondominios::getEmailsSindicos($recurso->condominio_id, 'reservas');
    }

    public static function getEmailsNotificacaoZelador(Recurso $recurso)
    {
        return Usuario::getZeladorEmailsByCondominio($recurso->condominio_id, 'reservas');
    }

    /**
     * Verifica se o solicitante já possui uma reserva em aberto. Ou seja, se possui uma reserva em aberto,
     * é devolvido false. Seria o caso de bloquear o solicitante para fazer novas reservas, até que a reserva
     * em aberto seja usufruída
     *
     * @param $unidadeId
     * @param $recursoId
     * @return bool
     */
    public static function existeReservaEmAberto($unidadeId, $recursoId, $data, $horario = null)
    {
        $existeReserva = Reserva::where('recurso_id', $recursoId)
            ->where('data', $data)
            ->where('unidade_id', $unidadeId)
            ->whereIn('status', ['P', 'C']);

        if(!is_null($horario)) {
            $existeReserva->where('horario', $horario);
        }

        $existeReserva = $existeReserva->get();

        return $existeReserva->count() > 0;
    }

    public static function validarQtde(Recurso $recurso, \DateTime $data)
    {
        // por padrão assumimos "semanal" que é o único limitador existente até o momento
        // $limitePeriodo = $recurso->config['reservasLimitePeriodo'];
        $limiteQtde = (int) $recurso->config['reservasLimiteQtde'];

        // obtendo o início e fim da semana da data informada
        $dataInicio = (clone $data)->modify('monday this week');
        $dataFim = (clone $data)->modify('sunday this week');

        $reservas = Reserva::where('recurso_id', $recurso->id)
            ->whereBetween('data', [$dataInicio, $dataFim])
            ->whereIn('status', [
                Reserva::STATUS_PENDENTE,
                Reserva::STATUS_CONFIRMADA
            ])
            ->count();

        return $reservas < $limiteQtde;
    }

    /**
     * @param $condominioId
     * @return mixed
     */
    public static function getReservasAguardandoVistoria($condominioId)
    {
        $query = DB::table('reservas')
            ->select('reservas.id', 'reservas.data', 'reservas.horario', 'recursos.nome as recurso', 'usuarios.nome as solicitante', 'usuarios.unidade')
            ->join('recursos', 'recursos.id', '=', 'reservas.recurso_id')
            ->join('condominios', 'condominios.id', '=', 'recursos.condominio_id')
            ->join('usuarios', 'usuarios.id', '=', 'reservas.unidade_id')
            ->where('recursos.condominio_id', $condominioId)
            ->where(DB::raw('curdate()'), '>', 'reservas.data')
            ->where('reservas.status', self::STATUS_CONFIRMADA)
            ->whereNull('reservas.vistoria_responsavel')
            ->orderBy('reservas.created_at', 'desc');

        return self::formatarReservasVistoria($query->get());
    }

    /**
     * @param $condominioId
     * @return mixed
     */
    public static function countReservasAguardandoVistoria($condominioId)
    {
        return count(self::getReservasAguardandoVistoria($condominioId));
    }

    public static function formatarReservasVistoria($reservas)
    {
        $retorno = [];

        foreach($reservas as $r) {
            $data = new \DateTime($r->data);

            $retorno[] = [
                'id' => (int) $r->id,
                'data' => $data->format('d/m/Y'),
                'solicitante' => "{$r->solicitante} ($r->unidade)",
                'horario' => $r->horario,
                'recurso' => $r->recurso,
            ];
        }

        return $retorno;
    }
}
