<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use App\Models\Condominio;

class RecursosSeeder extends Seeder
{
    public function run()
    {
        $condominio = Condominio::first();

        if (!$condominio) {
            $this->command->info('Nenhum condomínio encontrado. Execute o TestUserSeeder primeiro.');
            return;
        }

        DB::table('recursos')->insert([
            [
                'nome' => 'Salão de festas',
                'valor' => null,
                'status' => true,
                'condominio_id' => $condominio->id,
                'termo_compromisso_id' => null,
                'agendamento' => 'diario',
                'config' => json_encode(['reservasConfirmacaoAutomatica' => false, 'reservasLimitarQtde' => false]),
                'created_at' => now(),
                'updated_at' => now()
            ],
            [
                'nome' => 'Office',
                'valor' => null,
                'status' => true,
                'condominio_id' => $condominio->id,
                'termo_compromisso_id' => null,
                'agendamento' => 'horario',
                'config' => json_encode([
                    'reservasConfirmacaoAutomatica' => false,
                    'reservasLimitarQtde' => false,
                    'horario_funcionamento' => ['inicio' => '08:00', 'fim' => '18:00']
                ]),
                'created_at' => now(),
                'updated_at' => now()
            ]
        ]);

        $this->command->info('Recursos "Salão de festas" e "Office" criados com sucesso.');
    }
}
