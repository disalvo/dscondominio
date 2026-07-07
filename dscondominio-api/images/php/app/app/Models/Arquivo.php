<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\UploadedFile;

class Arquivo extends Model
{
    protected $table = 'arquivos';

    protected $fillable = [
        'id',
        'arquivo',
        'hash',
        'tamanho',
        'extensao'
    ];

    public function documento()
    {
        return $this->hasMany(Documento::class, 'arquivo_id');
    }

    /**
     * @param UploadedFile $upload
     * @param $condominio
     * @return Arquivo
     * @throws \Exception
     */
    public static function upload(UploadedFile $upload, $condominio, $renomear = true, $nomeInformado = null)
    {
        $data = new \DateTime();

        $nomeArquivo = str_replace(".{$upload->getClientOriginalExtension()}", '', $upload->getClientOriginalName());

        if($renomear) {
            $nomeArquivo = md5($data->getTimestamp() . $upload->getClientOriginalName());

            if(!is_null($nomeInformado)) {
                $nomeArquivo = $nomeInformado;
            }
        }

        $pasta = 'arquivos/documentos/' . md5($condominio);
        $size = $upload->getSize();
        $ext = $upload->getClientOriginalExtension();
        $originalName = $upload->getClientOriginalName();

        $upload->move($pasta, $nomeArquivo . '.' . $ext);

        $arquivo = new self();
        $arquivo->arquivo = $originalName;
        $arquivo->hash = $nomeArquivo;
        $arquivo->tamanho = $size;
        $arquivo->extensao = $ext;
        $arquivo->save();
        return $arquivo;
    }
}
