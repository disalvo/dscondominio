<?php

namespace App\Http\Mail;

use Illuminate\Support\Facades\Log;
use MailerSend\Helpers\Builder\Attachment;
use MailerSend\Helpers\Builder\EmailParams;
use MailerSend\Helpers\Builder\Recipient;
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\SMTP;

class OracleEmailDelivery extends Mail
{
    public function __construct()
    {
        parent::__construct();
    }

    /**
     * @param $data
     * @return bool|void
     * @throws \Psr\Http\Client\ClientExceptionInterface
     */
    public static function send($data)
    {
        try {
            $data['emails'] = array_unique($data['emails']);
            $data['emails'] = array_filter($data['emails'], function ($s) { return filter_var($s, FILTER_VALIDATE_EMAIL); });
            $emailsChunked = array_chunk($data['emails'], 50);

            $mailer = self::getMailer();

            foreach($emailsChunked as $emails) {
                foreach($emails as $email) {
                    $data['email'] = $email;
                    self::sendOne($data, $mailer);

                }
                sleep(1);
            }

            $mailer->smtpClose();

            return true;
        } catch (\Exception $e) {
            Log::info($e->getLine() . ' - ' . $e->getFile() . ' - ' . $e->getMessage());
        }
    }

    /**
     * @param $data
     * @return bool|void
     * @throws \Psr\Http\Client\ClientExceptionInterface
     */
    public static function sendOne($data, PHPMailer $mail = null)
    {
        try {
            $mail->addAddress($data['email'], '');

            $mail->Subject = $data['assunto'];
            $mail->Body    = $data['html'];
            //$mail->AltBody = 'This is the body in plain text for non-HTML mail clients';
            //$data['channel']

            if(array_key_exists('files', $data) && !empty($data['files'])) {
                foreach ($data['files'] as $file) {
                    $mail->addAttachment($file['filepath'], $file['filename']);
                }
            }

            if(array_key_exists('responderPara', $data) && !empty($data['responderPara'])) {
                $rp = is_array($data['responderPara'])
                    ? $data['responderPara'][0]
                    : $data['responderPara'];
                $rpn = array_key_exists('responderParaNome', $data) && !empty($data['responderParaNome'])
                    ? $data['responderParaNome']
                    : '';

                $mail->addReplyTo($rp, $rpn);
            }

            if($mail->send()) {
                // removing angular brackets
                $messageId = str_replace(['<', '>'], '', $mail->getLastMessageID());
                self::createSentLog($data, $messageId, new \DateTime);
            }

            return true;
        } catch (\Exception $e) {
            Log::info($e->getLine() . ' - ' . $e->getFile() . ' - ' . $e->getMessage());
        }
    }
}
