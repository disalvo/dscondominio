<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class EmpresaUsuarios extends Model
{
    protected $table = 'empresas_usuarios';

    public $timestamps = false;

    protected $fillable = [
        'id',
        'usuario_id',
        'empresa_id',
    ];

    public function empresa ()
    {
        return $this->belongsTo(Empresa::class);
    }

    public function usuario ()
    {
        return $this->belongsTo(Usuario::class);
    }
}