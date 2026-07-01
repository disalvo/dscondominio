<?php

namespace App\Models;

use App\Http\Mail\Mail;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\View;
use App\Http\Mail\ElasticEmail;

class Classificado extends Model
{
    use SoftDeletes;

    protected $table = 'classificados';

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
        'logo_id',
        'titulo',
        'descricao',
        'preco',
        'telefone',
        'instagram',
        'facebook',
        'site',
        'email',
        'telefone_whatsapp',
        'status',
        'categoria_id',
        'condominio_id',
        'morador_id',
    ];

    protected $statusNames = [
        'ativo' => 'Ativo',
        'pendente' => 'Pendente'
    ];

    protected $appends = [
        'statusStr',
    ];

    function getStatusStrAttribute()
    {
        return array_key_exists($this->status, $this->statusNames) ? $this->statusNames[$this->status] : '';
    }

    public function condominio()
    {
        return $this->belongsTo(Condominio::class, 'condominio_id');
    }

    public function morador()
    {
        return $this->belongsTo(Usuario::class, 'morador_id');
    }

    public function arquivo()
    {
        return $this->belongsTo(Arquivo::class, 'logo_id');
    }

    public function categoria()
    {
        return $this->belongsTo(ClassificadoCategoria::class, 'categoria_id');
    }

    public static function enviarEmailNovoAnuncio(Classificado $c)
    {
        try {
            $emails = SindicoCondominios::getEmailsSindicos($c->condominio_id);

            if(empty($emails)) {
                throw new \Exception('Não existem síndicos ou administradores para serem avisados por email.');
            }

            $emails = array_unique($emails);
            $assunto = env("NOME_ADM") . " - {$c->condominio->nome} - Novo anúncio incluído";

            $html = View::make('classificados.novo_anuncio', [
                'anuncio' => $c
            ])->render();

            $data = [
                'emails' => $emails,
                'assunto' => $assunto,
                'html' => $html,
                'canal' => 'santel-anuncios',
            ];

            if(!Mail::send($data)) {
                throw new \Exception('Falha ao enviar email.');
            }

            return true;
        }
        catch(\Exception $e)
        {
            return false;
        }
    }

    public static function enviarEmailAtualizacaoAnuncio(Classificado $c)
    {
        try {
            $assunto = env("NOME_ADM") . " - {$c->condominio->nome} - Anúncio atualizado";

            $html = View::make('classificados.atualizacao_anuncio', [
                'anuncio' => $c
            ])->render();

            $morador = Usuario::find($c->morador_id);

            $data = [
                'emails'    => [$morador->email],
                'assunto'   => $assunto,
                'html'      => $html,
                'channel'   => 'santel-anuncios',
            ];

            if(!Mail::send($data)) {
                throw new \Exception('Falha ao enviar email.');
            }

            return true;
        }
        catch(\Exception $e)
        {
            return false;
        }
    }

    public static function getAnuncios($categoriaId = null, $condominioId = null, $usuarioId = null, $status = null)
    {
        $retorno = [];
        $anuncios = Classificado::with('arquivo');

        if(!is_null($status)) {
            $anuncios = $anuncios->where('status', $status);
        }

        if(!is_null($categoriaId)) {
            $anuncios = $anuncios->where('categoria_id', $categoriaId);
        }

        if(!is_null($condominioId)) {
            $anuncios = $anuncios->where('condominio_id', $condominioId);
        }

        if(!is_null($usuarioId)) {
            $anuncios = $anuncios->where('morador_id', $usuarioId);
        }

        $anuncios = $anuncios->orderByDesc('id');
        $anuncios = $anuncios->get();

        foreach ($anuncios as $a) {
            $logo = ($a->arquivo instanceof Arquivo)
                ? "arquivos/documentos/".md5($a->condominio_id)."/{$a->arquivo->hash}.{$a->arquivo->extensao}"
                : null;

            $retorno[] = [
                'id' => $a->id,
                'titulo' => $a->titulo,
                'descricao' => $a->descricao,
                'preco' => $a->preco,
                'telefone' => $a->telefone,
                'instagram' => $a->instagram,
                'facebook' => $a->facebook,
                'site' => $a->site,
                'email' => $a->email,
                'whatsapp' => ($a->telefone_whatsapp) ? env('API_WHATSAPP') . $a->telefone : null,
                'logo' => $logo,
                'status' => $a->status,
            ];
        }

        return $retorno;
    }
}
