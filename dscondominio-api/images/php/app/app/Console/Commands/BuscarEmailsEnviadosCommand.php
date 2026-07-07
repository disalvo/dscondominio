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

/**
 * Class BuscarEmailsEnviadosCommand
 * @package App\Console\Commands
 */
class BuscarEmailsEnviadosCommand extends Command
{
    /**
     * The console command name.
     *
     * @var string
     */
    protected $signature = "email:listar";

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = "Traz a lista de emails enviados pelo ElasticMail";

    /**
     * Execute the console command.
     *
     * @return mixed
     */
    public function handle()
    {
        /**
         * Fazer somente a carga inicial dos email de hoje e ontem
         */
        $this->info("Iniciando command...");

        $url = env("ELASTIC_EMAIL_API_URL");
        $apiKey = env("ELASTIC_EMAIL_API_KEY");

        $this->info("Buscando emails de hoje e ontem para atualizar o status na nossa base de dados...");

        $hoje = new \DateTime();
        $inicio = clone $hoje;
        $inicio->modify('-3 days');
        $inicio->setTime(0, 0, 1);
        $hoje->setTime(23, 59, 59);

        $response = Http::get("{$url}log/events", [
            'apikey' => $apiKey,
            'from' => $inicio->format('Y-m-d\TH:i:s'),
            'to' => $hoje->format('Y-m-d\TH:i:s'),
            'statuses' => '2,3,4,5'
        ]);

        $this->info("Buscando de ".$inicio->format('Y-m-d\TH:i:s')." até ".$hoje->format('Y-m-d\TH:i:s'));

        $data = $response->json()['data']['recipients'];
        $this->info("Encontrados ".count($data)." eventos...");

        $msgIdsProcessados = [];

        DB::transaction(function () use ($data, &$msgIdsProcessados, $url, $apiKey) {
            foreach($data as $d) {
                if(in_array($d['msgid'], $msgIdsProcessados)) {
                    continue;
                }

                $entity = EmailLog::where('msgid', $d['msgid'])
                    ->where('canal', $d['channel'])
                    ->where('para', $d['to'])
                    ->select('id')
                    ->first();

                if ($entity) {
                    continue;
                }

                $dataUltimoStatus = \DateTime::createFromFormat(
                    'Y-m-d\TH:i:s',
                    $d['eventdate'],
                    new \DateTimeZone('UTC')
                );
                $dataUltimoStatus->setTimezone(new \DateTimeZone('America/Sao_Paulo'));

                $entity = new EmailLog();
                $entity->msgid = $d['msgid'];
                $entity->de = $d['fromemail'];
                $entity->para = $d['to'];
                $entity->assunto = $d['subject'];
                $entity->status = EmailLog::getStatusElastic(strtolower(trim($d['eventtype'])));
                $entity->canal = $d['channel'];
                $entity->origem = EmailLog::getOrigem($d['fromemail']);
                $entity->data_ultimo_status = $dataUltimoStatus;
                $entity->provider = 'elasticmail';
                $entity->save();

                $msgIdsProcessados[] = $d['msgid'];
            }
        });

        $this->info("Processados ".count($msgIdsProcessados)." emails...");

        $this->info("Finalizando command...");
    }
}
