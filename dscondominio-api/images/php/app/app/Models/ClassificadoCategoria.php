<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\View;

class ClassificadoCategoria extends Model
{
    use SoftDeletes;

    protected $table = 'classificados_categorias';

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
        'nome',
    ];

    public function classificado()
    {
        return $this->hasOne(Classificado::class, 'categoria_id');
    }
}