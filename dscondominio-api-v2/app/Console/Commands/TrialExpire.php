<?php

namespace App\Console\Commands;

use App\Services\AsaasService;
use Illuminate\Console\Command;

class TrialExpire extends Command
{
    protected $signature = 'assinaturas:trial-expire';
    protected $description = 'Downgrade de trials expirados para gratuito';

    public function handle(AsaasService $asaasService)
    {
        $this->info('Processando trials expirados...');
        $asaasService->processarTrialsExpirados();
        $this->info('Trials expirados processados.');
    }
}
