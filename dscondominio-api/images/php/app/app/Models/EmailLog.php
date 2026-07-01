<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class EmailLog extends Model
{
    protected $table = 'email_log';

    public $timestamps = false;

    protected $fillable = [
        'id',
        'msgid',
        'de',
        'para',
        'assunto',
        'status',
        'canal',
        'origem',
        'data_envio',
        'data_aberto',
        'data_clicado',
        'data_ultimo_status',
        'html',
        'anexo',
        'observacao',
        'provider',
    ];

    const STATUS_ELASTIC = [
        'readytosend' => 'aguardando_envio',
        'waitingtoretry' => 'aguardando_novo_envio',
        'sending' => 'enviando',
        'error' => 'erro',
        'sent' => 'enviado',
        'opened' => 'aberto',
        'clicked' => 'clicado',
        'unsubscribed' => 'solicitou_desinscricao',
        'abusereport' => 'reportou_spam',
        'bounced' => 'nao_enviado'
    ];

    const STATUS = [
        'aguardando_envio' => 'Aguardando envio',
        'aguardando_novo_envio' => 'Aguardando novo envio',
        'enviando' => 'Enviando',
        'erro' => 'Erro',
        'enviado' => 'Enviado',
        'aberto' => 'Aberto',
        'clicado' => 'Clicado',
        'solicitou_desinscricao' => 'Solicitou desinscrição',
        'reportou_spam' => 'Reportou spam',
        'nao_enviado' => 'Não enviado',
    ];

    const MAILERSEND_STATUS = [
        'processed' => 'Aguardando envio',
        'soft_bounced' => 'Erro (Soft Bounced)',
        'hard_bounced' => 'Erro (Hard Bounced)',
        'junk' => 'Erro',
        'delivered' => 'Enviado',
        'opened' => 'Aberto',
        'clicked' => 'Clicado',
        'unsubscribed' => 'Solicitou desinscrição',
        'spam_complaints' => 'Reportou spam',
        'nao_enviado' => 'Não enviado',
    ];

    const MAILERSEND_STATUS_WEBHOOK = [
        'activity.soft_bounced' => 'Erro (Soft Bounced)',
        'activity.hard_bounced' => 'Erro (Hard Bounced)',
        'activity.delivered' => 'Enviado',
        'activity.opened' => 'Aberto',
        'activity.clicked' => 'Clicado',
        'activity.unsubscribed' => 'Solicitou desinscrição',
        'activity.spam_complaint' => 'Reportou spam',
    ];

    const ORACLEDELIVERYEMAIL_STATUS = [
        'bounce_soft' => 'Erro (Soft Bounced)',
        'bounce_hard' => 'Erro (Hard Bounced)',
        '' => 'Enviado',
    ];

    protected $appends = [
        'statusStr',
        'emailHtml',
    ];

    public static function getStatusElastic($status)
    {
        return (array_key_exists($status, self::STATUS_ELASTIC))
            ? self::STATUS_ELASTIC[$status]
            : '';
    }

    public static function getStatusMailerSend($status)
    {
        return (array_key_exists($status, self::MAILERSEND_STATUS))
            ? self::MAILERSEND_STATUS[$status]
            : '';
    }

    public static function getStatusMailerSendWebhook($status)
    {
        return (array_key_exists($status, self::MAILERSEND_STATUS_WEBHOOK))
            ? self::MAILERSEND_STATUS_WEBHOOK[$status]
            : '';
    }

    public static function getStatusStr($status)
    {
        return (array_key_exists($status, self::STATUS))
            ? self::STATUS[$status]
            : '';
    }

    function getStatusStrAttribute()
    {
        return self::getStatusStr($this->status);
    }

    function getEmailHtmlAttribute()
    {
        return !is_null($this->html)
            ? gzinflate(base64_decode($this->html))
            : '';
    }

    public static function getOrigem($email)
    {
        return ($email === 'cobranca@santelimoveis.com.br')
            ? 'ADCWIN'
            : 'WEB';
    }
}
