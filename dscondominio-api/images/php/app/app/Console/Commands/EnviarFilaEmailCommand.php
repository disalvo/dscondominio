<?php
/**
 * @category Console/Command
 * @package  App\Console\Commands
 */
namespace App\Console\Commands;

use App\Http\Mail\Mail;
use App\Models\FilaEmails;
use Exception;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

/**
 * Class EnviarEmailBoletosCommand
 * @package App\Console\Commands
 */
class EnviarFilaEmailCommand extends Command
{
    /**
     * The console command name.
     *
     * @var string
     */
    protected $signature = "email:enviarfila";

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = "Envia os emails que estão na fila";


    /**
     * Execute the console command.
     *
     * @return mixed
     */
    public function handle()
    {
        $mailer = Mail::getMailer();

        FilaEmails::where('enviado', 0)
            ->orderBy('created_at', 'asc')
            ->offset(0)
            ->limit(500)
            ->chunk(10, function($emails) use ($mailer) {
                foreach ($emails as $email) {
                    try {
                        $data = [
                            'email' => $email->para,
                            'files' => $email->anexo,
                            'channel' => $email->tag,
                            'assunto' => $email->assunto,
                            'html' => Mail::decryptHtml($email->html),
                        ];

                        if(Mail::sendOne($data, $mailer)) {
                            $email->enviado = 1;
                            $email->save();
                            Log::info("Email #{$email->id} enviado.");
                        }
                    } catch (Exception $e) {
                        Log::info("Erro ao enviar boleto #{$email->id}. {$e->getMessage()}");
                    }
                }
                sleep(1);
            });
        $mailer->smtpClose();
    }
}
