<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\View;

class EnqueteResposta extends Model
{
    use SoftDeletes;

    protected $table = 'enquetes_respostas';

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
        'enquete_opcao_id',
        'morador_id',
        'ip',
        'agent',
    ];

    public function condominio()
    {
        return $this->belongsTo(Condominio::class, 'condominio_id', 'id');
    }

    public function tipo()
    {
        return $this->belongsTo(TipoDocumento::class);
    }
}