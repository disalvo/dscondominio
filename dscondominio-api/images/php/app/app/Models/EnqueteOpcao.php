<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\View;

class EnqueteOpcao extends Model
{
    use SoftDeletes;

    protected $table = 'enquetes_opcoes';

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
        'opcao',
        'enquete_id'
    ];

    public function enquete()
    {
        return $this->belongsTo(Enquete::class, 'enquete_id', 'id');
    }

    public function respostas()
    {
        return $this->hasMany(EnqueteResposta::class, 'enquete_opcao_id');
    }
}