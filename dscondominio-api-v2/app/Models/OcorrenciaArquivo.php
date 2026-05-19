<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Query\Builder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;

class OcorrenciaArquivo extends Model
{
    protected $table = 'ocorrencias_arquivos';

    protected $fillable = [
        'id',
        'ocorrencia_id',
        'arquivo_id',
    ];

    public function ocorrencia()
    {
        return $this->belongsTo(Ocorrencia::class, 'ocorrencia_id', 'id');
    }

    public function arquivo()
    {
        return $this->belongsTo(Arquivo::class, 'arquivo_id', 'id');
    }

    public static function upload(UploadedFile $file, int $ocorrenciaId)
    {
        $ocorrencia = Ocorrencia::find($ocorrenciaId);

        if (!$ocorrencia) {
            throw new \Exception('Ocorrência não encontrada.');
        }

        $condominio = $ocorrencia->condominio;

        $arquivo = Arquivo::upload($file, $condominio->id, true);

        $entity = new self;
        $entity->ocorrencia_id = $ocorrenciaId;
        $entity->arquivo_id = $arquivo->id;
        $entity->save();
    }
}