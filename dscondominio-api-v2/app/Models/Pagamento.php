<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Pagamento extends Model
{
    use SoftDeletes;

    protected $table = 'pagamentos';

    protected $fillable = [
        'condominio_assinatura_id',
        'condominio_id',
        'gateway_payment_id',
        'gateway',
        'valor',
        'forma_pagamento',
        'status',
        'vencimento',
        'data_pagamento',
        'description',
    ];

    protected $casts = [
        'valor' => 'decimal:2',
        'vencimento' => 'date',
        'data_pagamento' => 'datetime',
    ];

    public function assinatura()
    {
        return $this->belongsTo(CondominioAssinatura::class, 'condominio_assinatura_id');
    }

    public function condominio()
    {
        return $this->belongsTo(Condominio::class, 'condominio_id');
    }
}
