<?php
/**
 * @category Console/Command
 * @package  App\Console\Commands
 */
namespace App\Console\Commands;

use App\Models\EmailLog;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use MailerSend\MailerSend;
use MailerSend\Helpers\Builder\ActivityParams;
use PhpParser\Node\Stmt\DeclareDeclare;

/**
 * Class BuscarEmailsEnviadosCommand
 * @package App\Console\Commands
 */
class UpdateEmailsEnviadosCommand extends Command
{
    const STATUS_FINAIS = [
        'error',
        'unsubscribed',
        'abusereport',
        'clicked'
    ];

    const MAILERSEND_STATUS_ERRO = [
        'spam_complaints',
        'unsubscribed',
        'soft_bounced',
        'hard_bounced',
    ];

    const MAILERSEND_STATUS_FINAIS = [
        'spam_complaints',
        'unsubscribed',
        'soft_bounced',
        'hard_bounced',
        'clicked',
    ];

    /**
     * The console command name.
     *
     * @var string
     */
    protected $signature = "email:atualizar";

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = "Atualiza os status dos emails enviados";

    /**
     * Execute the console command.
     *
     * @return mixed
     */
    public function handle()
    {
        /**
         * Atualizar os status dos emails enviados pelo ElasticEmail e MailerSend
         */

        $this->info("Iniciando command...");

        $inicio = new \DateTime();
        $fim = new \DateTime();
        $inicio->modify('-3 days');
        $inicio->setTime(0, 0, 1);
        $fim->setTime(23, 59, 59);

        $this->fromElasticMail($inicio, $fim);

        $this->info("Finalizando command...");
    }

    protected function fromElasticMail($inicio, $fim)
    {
        $url = env("ELASTIC_EMAIL_API_URL");
        $apiKey = env("ELASTIC_EMAIL_API_KEY");

        $emails = EmailLog::whereBetween('data_ultimo_status', [$inicio, $fim])
            ->whereNotIn('status', self::STATUS_FINAIS)
            ->where('provider', 'elasticmail')
            ->select('id', 'msgid', 'status', 'html', 'anexo', 'data_envio', 'data_aberto', 'data_clicado', 'data_ultimo_status')
            ->get();

        $this->info("Encontrado ".count($emails)." emails...");

        DB::transaction(function () use ($emails, $url, $apiKey) {
            foreach($emails as $d) {
                // Buscando o status do email
                $statusEmail = Http::get("{$url}email/status", [
                    'apikey' => $apiKey,
                    'messageID' => $d->msgid
                ]);
                $statusEmail = $statusEmail->json()['data'];
                $status = EmailLog::getStatusElastic(strtolower($statusEmail['statusname']));

                if($status !== $d->status) {
                    $d->status = $status;
                }

                $dataUltimoStatus = \DateTime::createFromFormat(
                    'Y-m-d\TH:i:s',
                    $statusEmail['statuschangedate'],
                    new \DateTimeZone('UTC'));
                $dataUltimoStatus->setTimezone(new \DateTimeZone('America/Sao_Paulo'));
                if($d->data_ultimo_status !== $dataUltimoStatus->format('Y-m-d H:i:s')) {
                    $d->data_ultimo_status = $dataUltimoStatus;
                }

                if(is_null($d->data_envio) && !is_null($statusEmail['datesent'])) {
                    $dateSend = ($d->status !== 'erro')
                        ? $statusEmail['datesent']
                        : $statusEmail['statuschangedate'];

                    $dateSend = \DateTime::createFromFormat(
                        'Y-m-d\TH:i:s',
                        $dateSend,
                        new \DateTimeZone('UTC'));
                    $dateSend->setTimezone(new \DateTimeZone('America/Sao_Paulo'));
                    $d->data_envio = $dateSend;
                }

                if(is_null($d->data_aberto) && !is_null($statusEmail['dateopened'])) {
                    $dateOpened = \DateTime::createFromFormat(
                        'Y-m-d\TH:i:s',
                        $statusEmail['dateopened'],
                        new \DateTimeZone('UTC')
                    );
                    $dateOpened->setTimezone(new \DateTimeZone('America/Sao_Paulo'));
                    $d->data_aberto = $dateOpened;
                }

                if(is_null($d->data_clicado) && !is_null($statusEmail['dateclicked'])) {
                    $dateClicked = \DateTime::createFromFormat(
                        'Y-m-d\TH:i:s',
                        $statusEmail['dateclicked'],
                        new \DateTimeZone('UTC')
                    );
                    $dateClicked->setTimezone(new \DateTimeZone('America/Sao_Paulo'));
                    $d->data_clicado = $dateClicked;
                }

                if(is_null($d->html)) {
                    $contentEmail = Http::get("{$url}email/view", [
                        'apikey' => $apiKey,
                        'messageID' => $d->msgid
                    ]);
                    $contentEmail = $contentEmail->json();

                    if($contentEmail['success'] === true) {
                        $contentEmail = $contentEmail['data']['body'];
                        $d->html = base64_encode(gzdeflate($contentEmail));
                        // para retornar a string gzinflate($string);
                    }
                }

                if(is_null($d->anexo)) {
                    // Buscando anexos de email
                    $statusEmail = Http::get("{$url}email/listattachments", [
                        'apikey' => $apiKey,
                        'msgID' => $d->msgid
                    ]);
                    $anexosEmail = $statusEmail->json()['data'];
                    if(count($anexosEmail) > 0) {
                        $anexoEmail = [];
                        foreach ($anexosEmail as $anexo) {
                            $anexoEmail[] = $anexo['filename'];
                        }
                        $d->anexo = implode(', ', $anexoEmail);
                    }
                }

                $d->save();

                $this->info("Atualizado email {$d->msgid}");
            }
        });

        $this->info("Processados ".count($emails)." emails...");

        /**
         * Emails que sofreram bounce, vamos buscar a lista e gravar os detalhes
         */
        $this->info("Buscando emails que sofreram bounce...");

        $responseBounce = Http::get("{$url}log/events", [
            'apikey' => $apiKey,
            'from' => $inicio->format('Y-m-d\TH:i:s'),
            'to' => $fim->format('Y-m-d\TH:i:s'),
            'statuses' => '4'
        ]);
        $data = $responseBounce->json()['data']['recipients'];
        $this->info("Encontrados ".count($data)." eventos de bounce...");

        $msgBounceProcessados = [];
        DB::transaction(function () use ($data, &$msgBounceProcessados) {
            foreach ($data as $d) {
                $entity = EmailLog::where('msgid', $d['msgid'])
                    ->where('canal', $d['channel'])
                    ->where('para', $d['to'])
                    ->select('id')
                    ->first();

                if (!$entity) {
                    continue;
                }

                $bouncedText = "[{$d['eventdate']}] eventtype: {$d['eventtype']} | messagecategory: {$d['messagecategory']} | message: {$d['message']} <br />";

                $entity->observacao = $entity->observacao . $bouncedText;
                $entity->save();

                $msgBounceProcessados[] = $d['msgid'];
            }
        });

        $this->info("Processados ".count($msgBounceProcessados)." emails de bounce...");
    }
}
