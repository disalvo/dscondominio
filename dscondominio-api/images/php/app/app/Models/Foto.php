<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class Foto extends Model
{
    protected $fillable = ['usuario_id', 'imagem'];
}