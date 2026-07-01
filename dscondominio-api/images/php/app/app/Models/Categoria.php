<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Categoria extends Model
{
    use SoftDeletes;

    /**
     * @var string
     */
    protected $table = 'categorias';

    /**
     * @var array
     */
    protected $dates = ['deleted_at'];

    protected $casts = [
        'valor' => 'float',
    ];

    /**
     * @var array
     */
    protected $fillable = [
        'id',
        'nome',
        'valor',
        'empresa_id'
    ];
}