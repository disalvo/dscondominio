<?php

namespace App\Http\Mail;

use ElasticEmail\Configuration;
use ElasticEmail\Model\BodyPart;
use ElasticEmail\Model\EmailContent;
use ElasticEmail\Model\EmailTransactionalMessageData;
use ElasticEmail\Model\MessageAttachment;
use ElasticEmail\Model\Options;
use ElasticEmail\Model\TransactionalRecipient;
use GuzzleHttp\Client;
use Illuminate\Support\Facades\Log;
use PHPMailer\PHPMailer\PHPMailer;

class ElasticEmail
{
    public function __construct()
    {

    }

    public static function send($data)
    {
        $data['emails'] = array_unique($data['emails']);
        $data['emails'] = array_filter($data['emails'], function ($s) { return filter_var($s, FILTER_VALIDATE_EMAIL); });
        $emailsChunked = array_chunk($data['emails'], 100);

        foreach($emailsChunked as $emails) {
            foreach($emails as $email) {
                $data['email'] = $email;
                self::sendOne($data);
            }
        }
        return true;
    }

    public static function sendOne($data, PHPMailer $mail = null) {
        try {
            $config = Configuration::getDefaultConfiguration()->setApiKey('X-ElasticEmail-ApiKey', env('ELASTIC_EMAIL_API_KEY'));

            $apiInstance = new \ElasticEmail\Api\EmailsApi(new Client(), $config);

            $attachments = [];
            $files = [];

            if(array_key_exists('files', $data)) {
                if (is_string($data['files'])) {
                    $files = json_decode($data['files'], true);
                }

                if (is_array($data['files'])) {
                    $files = $data['files'];
                }
            }

            if(!empty($files)) {
                $filename = $files[0]['filename'];
                $filepath = public_path() . '/' . $files[0]['filepath'];
                $filetype = mime_content_type($filepath);

                $attachments = [
                    new MessageAttachment([
                        'binary_content' => base64_encode(file_get_contents($filepath)),
                        'name' => $filename,
                        'content_type' => $filetype,
                    ])
                ];
            }

            $email_message_data = new EmailTransactionalMessageData([
                "recipients" => new TransactionalRecipient([
                    "to" => [$data['email']]
                ]),
                "content" => new EmailContent([
                    "body" => [new BodyPart([
                        "content_type" => "HTML",
                        "content" => $data['html']
                    ])
                    ],
                    "from" => env('EMAIL_FROM'),
                    "subject" => $data['assunto'],
                    "attachments" => $attachments,
                ]),
                "options" => new Options([
                    "channel_name" => array_key_exists('channel', $data) ? $data['channel'] : ''
                ])
            ]);

            $response = $apiInstance->emailsTransactionalPost($email_message_data);

            Log::info("Email enviado " . $response->getMessageId());
            return true;
        } catch (\Exception $e) {
            //dd($e);
            Log::info($e->getLine() . ' - ' . $e->getFile() . ' - ' . $e->getMessage());
            return false;
        }
    }
}
