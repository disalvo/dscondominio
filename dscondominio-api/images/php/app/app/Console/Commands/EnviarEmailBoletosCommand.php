<?php
/**
 * @category Console/Command
 * @package  App\Console\Commands
 */
namespace App\Console\Commands;

use Exception;
use Illuminate\Console\Command;
use App\Models\Boleto;
use Illuminate\Support\Facades\DB;

/**
 * Class EnviarEmailBoletosCommand
 * @package App\Console\Commands
 */
class EnviarEmailBoletosCommand extends Command
{
    /**
     * The console command name.
     *
     * @var string
     */
    protected $signature = "email:boletos";

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = "Envia os boletos por email que ainda não foram enviados";


    /**
     * Execute the console command.
     *
     * @return mixed
     */
    public function handle()
    {
        $boletos = Boleto::where('email_enviado', 0)->get();

        foreach ($boletos as $boleto) {
            try {
                Boleto::enviarEmailBoleto($boleto);
                $boleto->email_enviado = 1;
                $boleto->save();

                $this->info("Boleto #{$boleto->id} enviado.");
            } catch (Exception $e) {
                $this->info("Erro ao enviar boleto #{$boleto->id}. {$e->getMessage()}");
            }
        }
    }
}
