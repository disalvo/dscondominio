<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class FilaEmails extends Model
{
    protected $table = 'fila_emails';

    protected $fillable = [
        'id',
        'de',
        'para',
        'assunto',
        'html',
        'anexo',
        'tag',
        'responder',
        'enviado',
        'object_id',
    ];

    public static function normalizeEmails($emails)
    {
        $emails = array_unique($emails);
        return array_filter($emails, function ($s) { return filter_var($s, FILTER_VALIDATE_EMAIL); });
    }
}
