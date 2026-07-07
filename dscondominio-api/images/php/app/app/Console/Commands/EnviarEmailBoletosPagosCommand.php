<?php
/**
 * @category Console/Command
 * @package  App\Console\Commands
 */
namespace App\Console\Commands;

use Exception;
use Illuminate\Console\Command;
use App\Models\Boleto;

/**
 * Class EnviarEmailBoletosCommand
 * @package App\Console\Commands
 */
class EnviarEmailBoletosPagosCommand extends Command
{
    /**
     * The console command name.
     *
     * @var string
     */
    protected $signature = "email:boletospagos";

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
                Boleto::enviarEmailBaixaPgto($boleto);
                $boleto->email_baixa_enviado = 1;
                $boleto->save();

                $this->info("Boleto #{$boleto->id} enviado.");
            } catch (Exception $e) {
                $this->info("Erro ao enviar boleto #{$boleto->id}. {$e->getMessage()}");
            }
        }
    }
}
