<?php

namespace Database\Seeders;

use App\Models\Plano;
use Illuminate\Database\Seeder;

class PlanosSeeder extends Seeder
{
    public function run(): void
    {
        Plano::create([
            'id' => 1,
            'nome' => 'Gratuito',
            'slug' => 'gratuito',
            'preco' => 0.00,
            'limite_unidades' => 15,
            'limite_armazenamento_mb' => 100,
            'limite_reservas_mes' => 15,
            'recursos' => ['onboarding' => true],
            'ativo' => true,
        ]);

        Plano::create([
            'id' => 2,
            'nome' => 'Essencial',
            'slug' => 'essencial',
            'preco' => 49.90,
            'limite_unidades' => 50,
            'limite_armazenamento_mb' => 1024,
            'limite_reservas_mes' => 50,
            'recursos' => ['bloqueio_periodo' => true],
            'ativo' => true,
        ]);

        Plano::create([
            'id' => 3,
            'nome' => 'Premium',
            'slug' => 'premium',
            'preco' => 99.90,
            'limite_unidades' => 200,
            'limite_armazenamento_mb' => 5120,
            'limite_reservas_mes' => null,
            'recursos' => ['regras_avancadas' => true, 'bloqueios_customizados' => true],
            'ativo' => true,
        ]);

        Plano::create([
            'id' => 4,
            'nome' => 'Administradora',
            'slug' => 'administradora',
            'preco' => null,
            'limite_unidades' => null,
            'limite_armazenamento_mb' => null,
            'limite_reservas_mes' => null,
            'recursos' => ['multi_condominio' => true],
            'ativo' => true,
        ]);
    }
}
