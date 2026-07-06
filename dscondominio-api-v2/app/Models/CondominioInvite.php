<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CondominioInvite extends Model
{
    protected $table = 'condominio_invites';

    protected $fillable = [
        'condominio_id',
        'token',
        'email_sindico',
        'expires_at',
        'used',
    ];

    protected $casts = [
        'expires_at' => 'datetime',
        'used' => 'boolean',
    ];

    public function condominio()
    {
        return $this->belongsTo(Condominio::class, 'condominio_id', 'id');
    }
}
