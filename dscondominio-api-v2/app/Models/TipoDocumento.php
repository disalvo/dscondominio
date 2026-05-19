<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TipoDocumento extends Model
{
    protected $table = 'tipos_documentos';

    protected $fillable = [
        'id',
        'nome',
        'slug'
    ];

    public function documento()
    {
        return $this->hasMany(Documento::class, 'tipo_id');
    }
}