<?php

namespace App\Console\Commands;

use App\Services\AsaasService;
use Illuminate\Console\Command;

class SincronizarAssinaturas extends Command
{
    protected $signature = 'assinaturas:sincronizar';
    protected $description = 'Sincroniza status das assinaturas com o Asaas';

    public function handle(AsaasService $asaasService)
    {
        $this->info('Sincronizando assinaturas...');
        $asaasService->sincronizarStatus();
        $this->info('Sincronização concluída.');
    }
}
