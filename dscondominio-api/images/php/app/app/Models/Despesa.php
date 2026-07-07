<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class Despesa extends Model
{
    protected $table = 'despesas';

    protected $fillable = [
        'id',
        'condominio_id',
        'categoria_id',
        'usuario_id',
        'data',
        'descricao',
        'qtde',
        'total',
        'despesa_parent_id'
    ];

    public function condominio()
    {
        return $this->hasOne('App\Models\Condominio', 'condominio_id');
    }

    public function categoria()
    {
        return $this->hasOne('App\Models\Categoria', 'categoria_id');
    }

    /**
     * @param array $condominios
     * @return \Illuminate\Support\Collection|array
     */
    public static function listar(array $condominios)
    {
        $despesas = DB::table('despesas')
                ->join('condominios', 'condominios.id', '=', 'despesas.condominio_id')
                ->join('categorias', 'categorias.id', '=', 'despesas.categoria_id')
                ->select([
                    'despesas.id',
                    DB::raw('DATE_FORMAT(despesas.data, "%Y-%m-%d") as data_despesa'),
                    'despesas.descricao',
                    'despesas.qtde',
                    'despesas.total',
                    'categorias.nome as categoria',
                    'condominios.nome as condominio',
                    'condominios.id as condominio_id',
                ])
                ->whereIn('despesas.condominio_id', $condominios)
                ->orderBy('despesas.id', 'desc')
                ->get();

        foreach ($despesas as $i => $d) {
            $despesas[$i]->total = (float) $d->total;
            $despesas[$i]->condominio_id = (int) $d->condominio_id;
        }

        return $despesas;
    }

    public static function getDespesas($condominioId, \DateTime $dataCompetencia)
    {
        $dataFinal = clone $dataCompetencia;
        $dataFinal->modify('last day of this month');

        $sql = "
            SELECT
                d.descricao,
                d.qtde,
                d.total,
                upper(c.nome) categoria
            FROM
                despesas d
            INNER JOIN
                categorias c on c.id = d.categoria_id
            INNER JOIN
                condominios co on co.id = d.condominio_id
            WHERE
                d.condominio_id = ?
                and d.data between ? and ?
            ORDER BY c.nome
        ";

        $despesas = DB::select($sql, [$condominioId, $dataCompetencia->format('Y-m-d'), $dataFinal->format('Y-m-d')]);

        $despesasCategorizadas = self::categorizarDespesas($despesas);
        $despesasSomatorio = self::somatorioCategoriasDespesas($despesas);

        $relatorio = [
            'despesas' => $despesasCategorizadas,
            'somatorio' => $despesasSomatorio,
            'condominio' => Condominio::find($condominioId),
            'total' => array_sum(array_values($despesasSomatorio))
        ];

        return $relatorio;
    }

    protected static function categorizarDespesas($despesas)
    {
        $dados = [];

        foreach ($despesas as $d) {
            $dados[$d->categoria][] = $d;
        }

        return $dados;
    }

    protected static function somatorioCategoriasDespesas($despesas)
    {
        $somatorio = [];

        foreach ($despesas as $categoria => $d) {
            $categoria = $d->categoria;

            if(!array_key_exists($categoria, $somatorio))
                $somatorio[$categoria] = 0;

            $somatorio[$categoria] = $somatorio[$categoria] + (float) $d->total;
        }

        return $somatorio;
    }

    public static function exportar(array $filtros, $condominios)
    {
        $despesas = DB::table('despesas')
            ->join('condominios', 'condominios.id', '=', 'despesas.condominio_id')
            ->join('categorias', 'categorias.id', '=', 'despesas.categoria_id')
            ->select([
                DB::raw('DATE_FORMAT(despesas.data, "%Y-%m-%d") as data_despesa'),
                'despesas.descricao',
                'despesas.qtde',
                'despesas.total',
                'categorias.nome as categoria',
                'condominios.nome as condominio',
            ])
            ->whereIn('despesas.condominio_id', $condominios);

        foreach($filtros as $filtro) {
            if(array_key_exists('field', $filtro) && $filtro['field'] === 'condominio') {
                $operador = self::getOperator($filtro['operator']);
                $despesas->where('condominios.nome', $operador, $filtro['value']);
            }

            if(!empty($filtro['filters'])) {
                foreach($filtro['filters'] as $f) {
                    if($f['field'] === 'data_despesa') {
                        $operador = self::getOperator($f['operator']);
                        $valor = explode('T', $f['value']);
                        $despesas->whereDate('despesas.data', $operador, $valor[0]);
                    }
                }
            }
        }

        $despesas->orderBy('data_despesa', 'desc');

        return collect($despesas->get())->map(function($x){ return (array) $x; })->toArray();
    }

    public static function getOperator($operator)
    {
        $o = "";

        switch($operator) {
            case 'contains':
                $o = 'like';
                break;
            case 'doesnotcontain':
                $o = 'not like';
                break;
            case 'lte':
                $o = '<=';
                break;
            case 'lt':
                $o = '<';
                break;
            case 'gte':
                $o = '>=';
                break;
            case 'gt':
                $o = '>';
                break;
            case 'eq':
                $o = '=';
                break;
            case 'neq':
                $o = '<>';
                break;
        }

        return $o;
    }

    /**
     * @param $ano
     * @param bool $condominioId
     * @return array
     */
    public static function getResumoDespesasMensais($ano, $condominioId = false)
    {
        $bind = [$ano];

        $sql = "
        select
          date_format(data, '%m/%Y') periodo,
          count(*) qtde,
          sum(total) total
        from despesas where year(data) = ? and deleted_at is null";

        if ($condominioId !== false) {
            $sql .= " and condominio_id = ? ";
            $bind[] = $condominioId;
        }
        
        $sql .= " group by DATE_FORMAT(data, '%m/%Y') order by data desc";

        return DB::select($sql, $bind);
    }
}