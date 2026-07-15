<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Condominio extends Model
{
    use SoftDeletes;

    /**
     * @var string
     */
    protected $table = 'condominios';

    /**
     * @var array
     */
    protected $dates = ['deleted_at'];

    /**
     * @var array
     */
    protected $fillable = [
        'id',
        'nome',
        'cnpj',
        'endereco',
        'numero',
        'bairro',
        'uf',
        'cidade',
        'cep',
        'status',
        'empresa_id',
        'codigo_erp',
        'config',
        'plano_id',
    ];

    protected $casts = [
        'config' => 'array'
    ];

    public function recursos()
    {
        return $this->hasMany(Recurso::class, 'condominio_id');
    }

    public function jaCadastrado($codigoErp)
    {
        $condominio = self::where('codigo_erp', $codigoErp)->first();

        if(!$condominio || $condominio->codigo_erp === $codigoErp)
            return false;

        return true;
    }

    public static function getUnidade($codigo = null) {
        // SAN<codigo_condominio>(4)<bloco>(2)<unidade>(3)
        if(!is_null($codigo))
            return (int) substr($codigo, strlen($codigo)-3, strlen($codigo));

        return false;
    }

    public static function getBloco($codigo = null) {
        // SAN<codigo_condominio>(4)<bloco>(2)<unidade>(3)
        if(!is_null($codigo))
            return (int) substr($codigo, strlen($codigo)-5, 2);

        return false;
    }

    /**
     * @return bool
     */
    public function isDocumentoNotificarPorEmail()
    {
        return is_array($this->config) && array_key_exists('documentosNotificarPorEmail', $this->config)
            && (bool) $this->config['documentosNotificarPorEmail'] === true;
    }

    /**
     * @return bool
     */
    public function isBloquearDataAcimaDias()
    {
        return is_array($this->config) && array_key_exists('reservasBloquearDatasAcima', $this->config)
            && (bool) $this->config['reservasBloquearDatasAcima'] === true;
    }

    /**
     * @return bool
     */
    public function isReservaVistoriaRequerida()
    {
        return is_array($this->config) && array_key_exists('RESERVA_SOLICITAR_VISTORIA', $this->config)
            && (bool) $this->config['RESERVA_SOLICITAR_VISTORIA'] === true;
    }

    /**
     * @return bool
     */
    public function getQttBloquearDias()
    {
        return is_array($this->config) && array_key_exists('reservasBloquearDatasAcimaDias', $this->config)
            ? (int) $this->config['reservasBloquearDatasAcimaDias']
            : 0;
    }

    public function plano()
    {
        return $this->belongsTo(Plano::class, 'plano_id');
    }

    public static function getEmailNotificacao(Condominio $condominio)
    {
        $emailsSindico = SindicoCondominios::getEmailsSindicos($condominio->id);
        $emailsZelador = Usuario::getZeladorEmailsByCondominio($condominio->id);
        return array_merge($emailsSindico, $emailsZelador);
    }
}
