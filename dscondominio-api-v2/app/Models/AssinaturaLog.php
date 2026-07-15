<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AssinaturaLog extends Model
{
    protected $table = 'assinatura_logs';

    public $timestamps = false;

    protected $fillable = [
        'condominio_assinatura_id',
        'acao',
        'detalhes',
        'origem',
        'created_at',
    ];

    protected $casts = [
        'detalhes' => 'array',
    ];
}
