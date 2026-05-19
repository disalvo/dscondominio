<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\DB;

class OcorrenciaAtualizacao extends Model
{
    protected $table = 'ocorrencias_atualizacoes';

    protected $fillable = [
        'id',
        'descricao',
        'ocorrencia_id',
        'usuario_id',
    ];

    protected $casts = [
        'created_at' => 'datetime:d/m/Y H:i'
    ];

    public function usuario()
    {
        return $this->belongsTo(Usuario::class, 'usuario_id', 'id');
    }

    public function ocorrencia()
    {
        return $this->belongsTo(Ocorrencia::class, 'ocorrencia_id', 'id');
    }

    public static function criarAtualizacao(Ocorrencia $ocorrencia, $usuario, $descricao)
    {
        $atualizacao = new OcorrenciaAtualizacao();
        $atualizacao->ocorrencia_id = $ocorrencia->id;
        $atualizacao->usuario_id = $usuario;
        $atualizacao->descricao = $descricao;
        $atualizacao->save();
    }
}