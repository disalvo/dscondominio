<?php

namespace App\Console\Commands;

use App\Services\AsaasService;
use Illuminate\Console\Command;

class Inadimplencia extends Command
{
    protected $signature = 'assinaturas:inadimplencia';
    protected $description = 'Marca assinaturas inadimplentes como suspensas';

    public function handle(AsaasService $asaasService)
    {
        $this->info('Processando inadimplências...');
        $asaasService->processarInadimplencia();
        $this->info('Inadimplências processadas.');
    }
}
