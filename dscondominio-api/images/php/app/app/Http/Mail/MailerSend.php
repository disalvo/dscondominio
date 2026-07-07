<?php

namespace App\Http\Mail;

use Illuminate\Support\Facades\Log;
use MailerSend\Helpers\Builder\Attachment;
use MailerSend\Helpers\Builder\EmailParams;
use MailerSend\Helpers\Builder\Recipient;
use PHPMailer\PHPMailer\PHPMailer;

class MailerSend extends Mail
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
            $mailersend = new \MailerSend\MailerSend(['api_key' => env('MAILER_SEND_API')]);

            $data['emails'] = array_unique($data['emails']);
            $data['emails'] = array_filter($data['emails'], function ($s) { return filter_var($s, FILTER_VALIDATE_EMAIL); });
            $emailsChunked = array_chunk($data['emails'], 100);

            foreach($emailsChunked as $emails) {
                foreach($emails as $email) {
                    $recipients = [
                        new Recipient($email, '')
                    ];

                    $attachments = [];
                    if(array_key_exists('files', $data) && !empty($data['files'])) {
                        foreach ($data['files'] as $file) {
                            $attachments[] = new Attachment(file_get_contents($file['filepath']), $file['filename']);
                        }
                    }

                    $tags = [];
                    if(array_key_exists('channel', $data) && !empty($data['channel'])) {
                        $tags[] = $data['channel'];
                    }

                    $emailParams = (new EmailParams())
                        ->setFrom(env('EMAIL_FROM'))
                        ->setFromName(env('NOME_SISTEMA'))
                        ->setRecipients($recipients)
                        ->setSubject($data['assunto'])
                        ->setHtml($data['html'])
                        ->setText($data['html'])
                        ->setAttachments($attachments)
                        ->setTags($tags);

                    if(array_key_exists('responderPara', $data) && !empty($data['responderPara'])) {
                        $rp = is_array($data['responderPara'])
                            ? $data['responderPara'][0]
                            : $data['responderPara'];
                        $emailParams->setReplyTo($rp);
                    }

                    if(array_key_exists('responderParaNome', $data) && !empty($data['responderParaNome'])) {
                        $emailParams->setReplyToName($data['responderParaNome']);
                    }


                    $mail = $mailersend->email->send($emailParams);

                    if($mail['status_code'] === 202) {
                        /**
                         * @var \GuzzleHttp\Psr7\Response $response
                         */
                        $response = $mail['response'];
                        $msgId = $response->getHeader('X-Message-Id')[0];

                        self::createLog($data, $email, $msgId);
                    }
                }
                sleep(6);
            }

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
            $mailersend = new \MailerSend\MailerSend(['api_key' => env('MAILER_SEND_API')]);

            $recipients = [
                new Recipient($data['email'], '')
            ];

            $attachments = [];
            if(array_key_exists('files', $data) && !empty($data['files'])) {
                foreach ($data['files'] as $file) {
                    $attachments[] = new Attachment(file_get_contents($file['filepath']), $file['filename']);
                }
            }

            $tags = [];
            if(array_key_exists('channel', $data) && !empty($data['channel'])) {
                $tags[] = $data['channel'];
            }

            $emailParams = (new EmailParams())
                ->setFrom(env('EMAIL_FROM'))
                ->setFromName(env('NOME_SISTEMA'))
                ->setRecipients($recipients)
                ->setSubject($data['assunto'])
                ->setHtml($data['html'])
                ->setText($data['html'])
                ->setAttachments($attachments)
                ->setTags($tags);

            if(array_key_exists('responderPara', $data) && !empty($data['responderPara'])) {
                $rp = is_array($data['responderPara'])
                    ? $data['responderPara'][0]
                    : $data['responderPara'];
                $emailParams->setReplyTo($rp);
            }

            if(array_key_exists('responderParaNome', $data) && !empty($data['responderParaNome'])) {
                $emailParams->setReplyToName($data['responderParaNome']);
            }


            $mail = $mailersend->email->send($emailParams);

            if($mail['status_code'] === 202) {
                /**
                 * @var \GuzzleHttp\Psr7\Response $response
                 */
                $response = $mail['response'];
                $msgId = $response->getHeader('X-Message-Id')[0];

                self::createLog($data, $data['email'], $msgId);
            }

            return true;
        } catch (\Exception $e) {
            Log::info($e->getLine() . ' - ' . $e->getFile() . ' - ' . $e->getMessage());
        }
    }
}
