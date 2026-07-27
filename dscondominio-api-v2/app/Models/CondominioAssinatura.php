<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class CondominioAssinatura extends Model
{
    use SoftDeletes;

    protected $table = 'condominio_assinaturas';

    protected $fillable = [
        'condominio_id',
        'plano_id',
        'asaas_subscription_id',
        'asaas_customer_id',
        'status',
        'proximo_vencimento',
        'trial_ends_at',
        'last_webhook_at',
    ];

    protected $casts = [
        'proximo_vencimento' => 'date',
        'trial_ends_at' => 'date',
        'last_webhook_at' => 'datetime',
        'deleted_at' => 'datetime',
    ];

    public function condominio()
    {
        return $this->belongsTo(Condominio::class, 'condominio_id');
    }

    public function plano()
    {
        return $this->belongsTo(Plano::class, 'plano_id');
    }

    public function logs()
    {
        return $this->hasMany(AssinaturaLog::class, 'condominio_assinatura_id');
    }

    public function pagamentos()
    {
        return $this->hasMany(Pagamento::class, 'condominio_assinatura_id');
    }
}
