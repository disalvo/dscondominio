<?php

namespace App\Models;

use Illuminate\Support\Facades\DB;

class Recurso extends BaseModel
{
    protected $table = 'recursos';

    protected $fillable = [
        'id',
        'nome',
        'valor',
        'status',
        'condominio_id',
        'termo_compromisso_id',
        'agendamento',
        'config'
    ];

    protected $casts = [
        'config' => 'array'
    ];

    public function reserva()
    {
        return $this->hasMany(Reserva::class, 'recurso_id');
    }

    public function condominio()
    {
        return $this->belongsTo(Condominio::class);
    }

    public static function getRecursos($condominioId)
    {
        $recursos = DB::table('recursos as r')
            ->select(
                'r.id',
                'r.nome',
                'r.valor',
                'r.agendamento',
                'r.config',
                'r.condominio_id',
                'r.status',
                'a.hash',
                'a.extensao',
                DB::raw("(CASE WHEN r.agendamento = 'diario' THEN 'Diário' ELSE 'Horário' END) AS agendamentoStr"),
                DB::raw("CONCAT('arquivos/documentos/', MD5(r.condominio_id), '/', a.hash, '.', a.extensao) AS arquivo")
            )
            ->leftJoin('documentos as d', 'd.id', '=', 'r.termo_compromisso_id')
            ->leftJoin('arquivos as a', 'a.id', '=', 'd.arquivo_id')
            ->where('r.condominio_id', $condominioId)
            ->where('r.status', 1)
            ->orderBy('r.nome')
            ->get();

        return $recursos;
    }

    /**
     * @return bool
     */
    public function isReservaConfirmacaoAutomatica()
    {
        return array_key_exists('reservasConfirmacaoAutomatica', $this->config)
            && (bool) $this->config['reservasConfirmacaoAutomatica'] === true;
    }

    /**
     * @return bool
     */
    public function isReservaLimitarQtde()
    {
        return array_key_exists('reservasLimitarQtde', $this->config)
            && (bool) $this->config['reservasLimitarQtde'] === true;
    }
}