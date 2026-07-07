<?php
/**
 * @category Console/Command
 * @package  App\Console\Commands
 */
namespace App\Console\Commands;

use App\Models\Documento;
use Exception;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * Class EnviarEmailDocumentosCommand
 * @package App\Console\Commands
 */
class EnviarEmailDocumentosCommand extends Command
{
    /**
     * The console command name.
     *
     * @var string
     */
    protected $signature = "email:documentos";

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = "Envia os documentos que estão pendentes para fila de envio de emails";


    /**
     * Execute the console command.
     *
     * @return mixed
     */
    public function handle()
    {
        Log::info('[EnviarEmailDocumentosCommand] Command iniciado');
        $docs = Documento::where('email_enviado', 0)->get();

        Log::info('[EnviarEmailDocumentosCommand] ' . count($docs) . ' para enviar emails na fila');

        foreach ($docs as $doc) {
            try {
                if(Documento::enviarEmailNovoDocumento($doc)) {
                    $doc->email_enviado = 1;
                    $doc->save();


                    Log::info("Documento #{$doc->id} enviado.");
                    $this->info("Documento #{$doc->id} enviado.");
                }
            } catch (Exception $e) {
                Log::info("Erro ao enviar documento #{$doc->id}. {$e->getMessage()}");
                $this->info("Erro ao enviar documento #{$doc->id}. {$e->getMessage()}");
            }
        }

        Log::info('[EnviarEmailDocumentosCommand] Command finalizou');
    }
}
