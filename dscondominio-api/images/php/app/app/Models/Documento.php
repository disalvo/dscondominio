<?php

namespace App\Models;

use App\Http\Mail\Mail;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\View;

class Documento extends Model
{
    use SoftDeletes;

    protected $table = 'documentos';

    protected $dates = ['deleted_at'];

    protected $fillable = [
        'id',
        'titulo',
        'email_enviado',
        'tipo_id',
        'condominio_id',
        'arquivo_id',
        'imagem_email',
        'created_at'
    ];

    protected $appends = ['download'];

    public function tipo()
    {
        return $this->belongsTo(TipoDocumento::class);
    }

    public function condominio()
    {
        return $this->belongsTo(Condominio::class);
    }

    public function arquivo()
    {
        return $this->belongsTo(Arquivo::class);
    }

    function getDownloadAttribute($value)
    {
        return "public/arquivos/documentos/".md5($this->condominio_id)."/{$this->arquivo->hash}.{$this->arquivo->extensao}";
    }

    public static function upload(array $files)
    {
        foreach ($files as $file) {
            /**
             * @var UploadedFile $file
             */
            $nomeArquivo = $file->getClientOriginalName();

            $codigoErp = substr($nomeArquivo, 0, 4);
            $condominio = Condominio::where('codigo_erp', $codigoErp)->select('id')->first();

            $arquivo = Arquivo::upload($file, $condominio->id);

            $doc = new self;
            $doc->titulo = self::getDescricaoArquivoLote($nomeArquivo);
            $doc->tipo_id = self::getTipoArquivoLote($nomeArquivo);
            $doc->condominio_id = $condominio->id;
            $doc->arquivo_id = $arquivo->id;
            $doc->save();
        }
    }

    public static function getDescricaoArquivoLote($nome)
    {
        $hoje = new \DateTime();

        switch(true) {
            case strpos($nome, 'FCA') !== false:
                return "Extrato diário {$hoje->format('d/m/Y')}";

            case strpos($nome, 'BAL') !== false:
                return "Balancete {$hoje->format('m/Y')}";
        }
    }

    public static function getTipoArquivoLote($nome)
    {
        $slug = '';

        switch(true) {
            case strpos($nome, 'FCA') !== false:
                $slug = 'extrato_diario';
                break;

            case strpos($nome, 'BAL') !== false:
                $slug = 'balancete';
                break;
        }

        $td = TipoDocumento::where('slug', $slug)->select('id')->first();
        return $td->id;
    }

    public static function enviarEmailNovoDocumento(Documento $d)
    {
        try {
            /**
             * Se o condomínio estiver configurado para não notificar por email, sai fora.
             */
            if(!self::getIsNotificaPorEmail($d)) {
                return true;
            }

            $emails = Usuario::getMoradoresByCondominio($d->condominio_id);

            if(empty($emails)) {
                throw new \Exception('Não existem moradores para serem notificados via email.');
            }

            $assunto = env("NOME_ADM") . " - {$d->condominio->nome} - Novo documento disponibilizado";

            $html = View::make('documentos.documento', [
                'documento' => $d
            ])->render();

            // Enviando os emails para a fila
            $emails = FilaEmails::normalizeEmails($emails);
            $html = Mail::encryptHtml($html);

            foreach($emails as $email) {
                $anexos = [];
                $existeEmail = FilaEmails::where('para', $email)
                    ->where('html', $html)
                    ->where('enviado', 0)
                    ->get();

                if ($existeEmail->count() > 0) {
                    continue;
                }

                if (!is_null($d->imagem_email)) {
                    $anexos[] = [
                        'filename' => 'imagem_email',
                        'filepath' => $d->imagem_email
                    ];
                }


                $entity = new FilaEmails();
                $entity->de            = env('EMAIL_FROM');
                $entity->para          = $email;
                $entity->assunto       = $assunto;
                $entity->html          = $html;
                $entity->anexo         = json_encode($anexos);
                $entity->tag           = 'santel-documentos';
                $entity->enviado       = 0;
                $entity->object_id     = $d->id;
                $entity->save();
            }

            /*if(!Mail::send($data)) {
                throw new \Exception('Falha ao enviar email.');
            }*/

            return true;
        }
        catch(\Exception $e)
        {
            return false;
        }
    }

    public static function getIsNotificaPorEmail(Documento $documento)
    {
        $config = $documento->condominio->config;

        return array_key_exists('documentosNotificarPorEmail', $config) && $config['documentosNotificarPorEmail'] === true;
    }

}
