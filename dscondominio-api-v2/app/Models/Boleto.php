<?php

namespace App\Models;

use App\Http\Mail\Mail;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\View;

class Boleto extends Model
{
    use SoftDeletes;

    const STATUS_EM_ABERTO = 'em_aberto';
    const STATUS_PAGO = 'pago';

    protected $table = 'boletos';

    /**
     * @var array
     */
    protected $dates = [
        'deleted_at',
        'referencia',
        'data_vencimento'
    ];

    protected $fillable = [
        'id',
        'condominio_id',
        'bloco',
        'unidade',
        'numero_recibo',
        'data_envio',
        'data_vencimento',
        'data_pagamento',
        'referencia',
        'descricao',
        'valor',
        'arquivo',
        'email_enviado',
        'email_baixa_enviado',
        'linha_digitavel',
        'status',
    ];

    public static $statusNames = [
        'em_aberto' => 'Em aberto',
        'pago'      => 'Pago'
    ];

    protected $appends = [
        'statusStr',
        'referenciaStr',
        'dataVencimentoStr',
        'download',
    ];

    public function condominio()
    {
        return $this->belongsTo(Condominio::class, 'condominio_id', 'id');
    }

    function getStatusStrAttribute()
    {
        return array_key_exists($this->status, self::$statusNames) ? self::$statusNames[$this->status] : '';
    }

    function getReferenciaStrAttribute()
    {
        return ($this->referencia instanceof \DateTime)
            ? $this->referencia->format('m/Y')
            : '';
    }

    function getDataVencimentoStrAttribute()
    {
        return ($this->data_vencimento instanceof \DateTime)
            ? $this->data_vencimento->format('d/m/Y')
            : '';
    }

    function getDownloadAttribute()
    {
        return 'arquivos/boletos/'.md5($this->condominio_id).'/'.$this->arquivo;
    }

    /**
     * @param $usuario
     * @return mixed
     */
    public static function getBoletosMorador($usuario, $limit = false, $ano = false)
    {
        $boletos = Boleto::select(
            'id',
            'valor',
            'data_vencimento',
            'referencia',
            'status',
            'descricao',
            'arquivo',
            'linha_digitavel',
            'condominio_id'
        )
        ->where('unidade', $usuario->unidade)
        ->where('condominio_id', $usuario->condominio_id)
        ->orderBy('data_vencimento', 'desc');

        if (!is_null($usuario->bloco)) {
            $boletos->where('bloco', $usuario->bloco);
        }

        if($ano !== false) {
            $boletos = $boletos->whereYear('referencia', '=', $ano);
        }

        if($limit !== false) {
            $boletos = $boletos->limit($limit);
        }

        $boletos = $boletos->get();

        foreach($boletos as $i => $b) {
            $boletos[$i]->valor = (float) $b->valor;
        }

        $boletos = $boletos->toArray();

        foreach($boletos as $i => $b) {
            $referencia = \DateTime::createFromFormat('Y-m-d', substr($b['referencia'], 0, 10));
            $boletos[$i]['referencia'] = $referencia ? $referencia->format('m/Y') : $b['referencia'];
            $dataVencimento = \DateTime::createFromFormat('Y-m-d', substr($b['data_vencimento'], 0, 10));
            $boletos[$i]['data_vencimento'] = $dataVencimento ? $dataVencimento->format('d/m/Y') : $b['data_vencimento'];
        }

        return $boletos;
    }

    public static function getBoletosByCondominioERef($condominio, \DateTime $referencia)
    {
        $boletos = Boleto::select(
            'id',
            'bloco',
            'unidade',
            'valor',
            'data_vencimento',
            'data_envio',
            'referencia',
            'status',
            'descricao',
            'numero_recibo'
        )
            ->where('condominio_id', $condominio)
            ->whereYear('referencia', '=', $referencia->format('Y'))
            ->whereMonth('referencia', '=', $referencia->format('m'))
            ->orderBy('bloco', 'asc')
            ->orderBy('unidade', 'asc')
            ->orderBy('data_vencimento', 'desc')
            ->get()
            ->toArray();

        foreach($boletos as $i => $b) {
            $boletos[$i]['valor'] = (float) $b['valor'];
        }

        return $boletos;
    }

    public static function enviarEmailBoleto(Boleto $boleto)
    {
        try {
            $condominio = $boleto->condominio;

            $usuarios = Usuario::where('condominio_id', $condominio->id)
                ->where('bloco', $boleto->bloco)
                ->where('unidade', $boleto->unidade)
                ->where('email_boletos', 1)
                ->select('email', 'nome')
                ->get();

            $assunto = "Santel Imóveis - {$condominio->nome} - Boleto {$boleto->numero_recibo} - {$boleto->descricao}";
            $assunto .= (((int) $boleto->bloco !== 0) ? " - BL {$boleto->bloco}" : "");
            $assunto .= " - UNID. {$boleto->unidade}";

            /*$filename = $boleto->arquivo;
            $fileNameWithFullPath = base_path() . '/public/arquivos/boletos/' . md5($condominio->id) . '/' . $boleto->arquivo;*/

            foreach($usuarios as $u) {
                $html = View::make('boletos.boleto', [
                    'boleto' => $boleto,
                    'condominio' => $condominio,
                    'morador' => $u->nome,
                ])->render();

                $data = [
                    'emails'    => [$u->email],
                    'assunto'   => $assunto,
                    'html'      => $html,
                    'channel'   => 'santel-boletos',
                    /*'files'      => [[
                        'filename' => $filename,
                        'filepath' => $fileNameWithFullPath
                    ]]*/
                ];

                if(!Mail::send($data)) {
                    throw new \Exception('Falha ao enviar email.');
                }
            }

            return true;
        }
        catch(\Exception $e)
        {
            return false;
        }
    }

    public static function enviarEmailBaixaPgto(Boleto $boleto)
    {
        try {
            $condominio = $boleto->condominio;

            $usuarios = Usuario::where('condominio_id', $condominio->id)
                ->where('bloco', $boleto->bloco)
                ->where('unidade', $boleto->unidade)
                ->where('email_boletos', 1)
                ->select('email', 'nome')
                ->get();

            $assunto = "Santel Imóveis - {$condominio->nome} - Pagamento confirmado - Boleto {$boleto->numero_recibo} - {$boleto->descricao}";
            $assunto .= (((int) $boleto->bloco !== 0) ? " - BL {$boleto->bloco}" : "");
            $assunto .= " - UNID. {$boleto->unidade}";

            foreach($usuarios as $u) {
                $html = View::make('boletos.confirmacao_pgto', [
                    'boleto' => $boleto,
                    'condominio' => $condominio,
                    'morador' => $u->nome,
                ])->render();

                $data = [
                    'emails'    => [$u->email],
                    'assunto'   => $assunto,
                    'html'      => $html,
                    'channel'   => 'santel-boletos'
                ];

                if(!Mail::send($data)) {
                    throw new \Exception('Falha ao enviar email.');
                }
                sleep(1);
            }

            return true;
        }
        catch(\Exception $e)
        {
            return false;
        }
    }

    public static function getStatusBoletos() {
        return array_keys(self::$statusNames);
    }

    public static function getBoletosPorAno($unidade, $condominioId) {
        $result = Boleto::where('unidade', $unidade)
            ->where('condominio_id', $condominioId)
            ->selectRaw('YEAR(referencia) ano')
            ->groupBy('ano')
            ->orderBy('ano')
            ->get();

        return array_map(function($r) {
            return (int) $r['ano'];
        }, $result->toArray());
    }

}
