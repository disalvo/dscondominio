<?php

namespace App\Console;

use App\Console\Commands\EnviarEmailBoletosCommand;
use App\Console\Commands\BuscarEmailsEnviadosCommand;
use App\Console\Commands\EnviarEmailDocumentosCommand;
use App\Console\Commands\EnviarFilaEmailCommand;
use App\Console\Commands\RemoverArquivosAntigosCommand;
use App\Console\Commands\TesteEnvioEmailCommand;
use App\Console\Commands\UpdateEmailsEnviadosCommand;
use Illuminate\Console\Scheduling\Schedule;
use Laravel\Lumen\Console\Kernel as ConsoleKernel;

class Kernel extends ConsoleKernel
{
    /**
     * The Artisan commands provided by your application.
     *
     * @var array
     */
    protected $commands = [
        \Laravelista\LumenVendorPublish\VendorPublishCommand::class,
        EnviarEmailBoletosCommand::class,
        BuscarEmailsEnviadosCommand::class,
        UpdateEmailsEnviadosCommand::class,
        EnviarEmailDocumentosCommand::class,
        EnviarFilaEmailCommand::class,
        TesteEnvioEmailCommand::class,
        RemoverArquivosAntigosCommand::class,
    ];

    /**
     * Define the application's command schedule.
     *
     * @param  \Illuminate\Console\Scheduling\Schedule  $schedule
     * @return void
     */
    protected function schedule(Schedule $schedule)
    {
        $schedule->command('email:boletos')
            ->weekdays()
            ->everyFifteenMinutes()
            ->between('8:00', '17:00')
            ->withoutOverlapping();

        /*$schedule->command('email:boletospagos')
            ->weekdays()
            ->everyFifteenMinutes()
            ->between('8:00', '17:00')
            ->withoutOverlapping();*/

        $schedule->command('email:listar')
            ->weekdays()
            ->hourly()
            ->between('8:00', '18:00')
            ->withoutOverlapping();

        $schedule->command('email:atualizar')
            ->weekdays()
            ->everyThirtyMinutes()
            ->between('8:00', '20:00')
            ->withoutOverlapping();

        $schedule->command('email:documentos')
            ->weekdays()
            ->everyThirtyMinutes()
            ->between('8:00', '20:00')
            ->withoutOverlapping();

        $schedule->command('email:enviarfila')
            ->weekdays()
            ->everyTenMinutes()
            ->between('8:00', '20:00')
            ->withoutOverlapping();

        $schedule->command('arquivos:remover:antigos')
            ->everyFourHours()
            ->between('8:00', '20:00')
            ->withoutOverlapping();
    }
}
