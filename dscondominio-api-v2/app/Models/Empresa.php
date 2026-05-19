<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Empresa extends Model
{
    protected $table = 'empresas';

    protected $fillable = [
        'id',
        'nome',
        'cnpj',
        'data_expira_licenca',
        'status',
    ];
}