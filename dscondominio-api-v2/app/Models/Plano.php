<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Plano extends Model
{
    protected $table = 'planos';

    protected $fillable = [
        'id',
        'nome',
        'slug',
        'preco',
        'limite_unidades',
        'limite_armazenamento_mb',
        'limite_reservas_mes',
        'recursos',
        'ativo',
    ];

    protected $casts = [
        'recursos' => 'array',
        'preco' => 'float',
        'ativo' => 'boolean',
        'limite_unidades' => 'integer',
        'limite_armazenamento_mb' => 'integer',
        'limite_reservas_mes' => 'integer',
    ];

    public function assinaturas()
    {
        return $this->hasMany(CondominioAssinatura::class, 'plano_id');
    }
}
