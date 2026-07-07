<?php

namespace App\Models;

use App\Http\Mail\Mail;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\View;

class Enquete extends Model
{
    use SoftDeletes;

    protected $table = 'enquetes';

    /**
     * @var array
     */
    protected $dates = [
        'deleted_at',
        'created_at',
        'modified_at'
    ];

    protected $fillable = [
        'id',
        'titulo',
        'situacao',
        'condominio_id'
    ];

    protected $situacaoNames = [
        'ativo' => 'Ativa',
        'encerrado' => 'Encerrada'
    ];

    protected $appends = [
        'situacaoStr',
    ];

    function getSituacaoStrAttribute()
    {
        return array_key_exists($this->situacao, $this->situacaoNames) ? $this->situacaoNames[$this->situacao] : '';
    }

    public function condominio()
    {
        return $this->belongsTo(Condominio::class, 'condominio_id');
    }

    public function opcoes()
    {
        return $this->hasMany(EnqueteOpcao::class, 'enquete_id');
    }

    public static function getEnquetesMorador($usuario, $somenteNaoVotadas = false)
    {
        /**
         * Somente uma unidade pode votar, independente de quantos logins ela tem.
         *
         * Vamos buscar essas unidades, para posteriormente validar se pelo menos uma delas já votou
         */
        $usuariosUnidade = Usuario::where('condominio_id', $usuario->condominio_id)
            ->where('unidade', $usuario->unidade)
            //->where('bloco', $usuario->bloco)
            ->select('id');

        if(!is_null($usuario->bloco)) {
            $usuariosUnidade->where('bloco', $usuario->bloco);
        }

        $usuariosUnidade->pluck('id');

        $enquetes = DB::table('enquetes')
            ->join('enquetes_opcoes', 'enquetes_opcoes.enquete_id', '=', 'enquetes.id')
            ->leftJoin('enquetes_respostas', function($j) use ($usuariosUnidade) {
                $j->on('enquetes_respostas.enquete_opcao_id', '=', 'enquetes_opcoes.id')
                    ->whereIn('enquetes_respostas.morador_id', $usuariosUnidade);
            })
            ->select('enquetes.id', 'enquetes.titulo', 'enquetes_opcoes.opcao', 'enquetes_opcoes.id as opcao_id', 'enquetes_respostas.enquete_opcao_id as enquete_opcao_selecionada')
            ->where('enquetes.condominio_id', $usuario->condominio_id)
            ->where('enquetes.situacao', 'ativo')
            ->whereNull('enquetes.deleted_at')
            ->whereNull('enquetes_opcoes.deleted_at');

        if($somenteNaoVotadas) {
            /**
             * @var Collection $enquetesJaVotadas
             */
            $enquetesJaVotadas = self::getEnquetesJaVotadas($usuario->condominio_id, $usuariosUnidade);
            $enquetes->whereNotIn('enquetes.id', $enquetesJaVotadas);
        }

        return self::formatarRetorno($enquetes->get());
    }

    public static function getEnquetesJaVotadas($condominioId, $usuariosUnidade)
    {
        return DB::table('enquetes')
            ->join('enquetes_opcoes', 'enquetes_opcoes.enquete_id', '=', 'enquetes.id')
            ->join('enquetes_respostas', 'enquetes_respostas.enquete_opcao_id', '=', 'enquetes_opcoes.id')
            ->select('enquetes.id')
            ->where('enquetes.condominio_id', $condominioId)
            ->where('enquetes.situacao', 'ativo')
            ->whereNull('enquetes.deleted_at')
            ->whereIn('enquetes_respostas.morador_id', $usuariosUnidade)
            ->pluck('enquetes.id');
    }

    public static function jaVotada($enqueteId)
    {
        $count = DB::table('enquetes')
            ->join('enquetes_opcoes', 'enquetes_opcoes.enquete_id', '=', 'enquetes.id')
            ->join('enquetes_respostas', 'enquetes_respostas.enquete_opcao_id', '=', 'enquetes_opcoes.id')
            ->selectRaw("count('enquetes_respostas.id') as qtdeVotos")
            ->where('enquetes.id', $enqueteId)
            ->first();

        return ((int) $count->qtdeVotos > 0);
    }

    public static function getResultado($enqueteId)
    {
        return DB::table('enquetes_opcoes')
            ->leftJoin('enquetes_respostas', 'enquetes_respostas.enquete_opcao_id', '=', 'enquetes_opcoes.id')
            ->crossJoin(DB::raw('(select count(*) as total from enquetes_opcoes eo2 inner join enquetes_respostas er2 on er2.enquete_opcao_id = eo2.id where eo2.enquete_id = '.$enqueteId.') tot'))
            ->select(
                DB::raw("count(enquetes_respostas.id) votos"),
                "enquetes_opcoes.opcao",
                DB::raw("format((100*count(enquetes_respostas.id)/tot.total), 2) as percentual")
            )
            ->where('enquetes_opcoes.enquete_id', $enqueteId)
            ->whereNull('enquetes_opcoes.deleted_at')
            ->groupBy('enquetes_opcoes.id', 'enquetes_opcoes.opcao', 'tot.total')
            ->orderBy('enquetes_opcoes.id')
            ->get();

        return $qtde;
    }

    public static function getRelatorio($enqueteId)
    {
        $sql = 'select 
                    u.nome,
                    u.bloco,
                    u.unidade,
                    eo.opcao voto,
                    DATE_FORMAT(er.created_at, "%d/%m/%Y %H:%i:%s") registrado_em,
                    er.ip,
                    er.agent dados
                from enquetes_respostas er 
                inner join enquetes_opcoes eo on eo.id = er.enquete_opcao_id 
                inner join usuarios u on u.id = er.morador_id 
                where eo.enquete_id = ? order by er.created_at asc';

        return DB::select($sql, [$enqueteId]);
    }

    protected static function formatarRetorno($enquetes)
    {
        $r = [];

        $enquetes->map(function($e) use (&$r) {
            if(!array_key_exists($e->id, $r)) {
                $r[$e->id] = [
                    'id' => $e->id,
                    'titulo' => $e->titulo,
                    'opcoes' => [],
                ];
            }

            if(!is_null($e->enquete_opcao_selecionada)) {
                $r[$e->id]['opcao_selecionada'] = $e->enquete_opcao_selecionada;
            }

            $r[$e->id]['opcoes'][] = [
                'id' => $e->opcao_id,
                'opcao' => $e->opcao,
            ];
        });

        return array_values($r);
    }

    public static function enviarEmailNovaEnquete($enq)
    {
        try {
            $emails = Usuario::getMoradoresByCondominio($enq->condominio_id);

            if(empty($emails)) {
                throw new \Exception('Não existem moradores para serem notificados via email.');
            }

            $assunto = env("NOME_ADM") . " - {$enq->condominio->nome} - Nova enquete disponibilizada";

            $html = View::make('enquetes.enquete', [
                'enquete' => $enq,
            ])->render();

            $data = [
                'emails'    => $emails,
                'assunto'   => $assunto,
                'html'      => $html,
                'channel'   => 'santel-enquetes',
            ];

            if(!Mail::send($data)) {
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
}
