<?php
/**
 * @category Console/Command
 * @package  App\Console\Commands
 */
namespace App\Console\Commands;

use App\Models\EmailLog;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Http;

/**
 * Class RemoverArquivosAntigosCommand
 * @package App\Console\Commands
 */
class RemoverArquivosAntigosCommand extends Command
{
    /**
     * The console command name.
     *
     * @var string
     */
    protected $signature = "arquivos:remover:antigos";

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = "Remover arquivos antigos";

    /**
     * Execute the console command.
     *
     * @return mixed
     */
    public function handle()
    {
        $this->info("Iniciando command...");

        $this->removerRelatoriosAntigos();

        $this->info("Finalizando command...");
    }

    /**
     * @throws \Exception
     */
    protected function removerRelatoriosAntigos()
    {
        $iterator = new \GlobIterator(public_path() . '/excel/*.xlsx', \FilesystemIterator::KEY_AS_FILENAME);
        foreach ($iterator as $b) {
            /**
             * @var \SplFileInfo $b
             */
            $createdTime = \DateTime::createFromFormat('U', $b->getCTime());
            $now = new \DateTime();
            // File exist for more than 1 day
            if ($createdTime->diff($now)->days > 0) {
                $this->info("Removendo arquivo: " . $b->getFilename());
                File::delete($b->getPathname());
            }
        }
    }
}
