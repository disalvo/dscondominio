<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class TestUserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run()
    {
        // 1. Create a dummy Condominio
        $condominioId = DB::table('condominios')->insertGetId([
            'nome' => 'Condominio Teste',
            'endereco' => 'Rua das Flores, 123',
            'cidade' => 'São Paulo',
            'uf' => 'SP',
            'cep' => '01000000',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // 2. Create a dummy Resident User (Morador)
        DB::table('usuarios')->insert([
            'nome' => 'Morador de Teste',
            'email' => 'morador@teste.com',
            'senha' => Hash::make('password123'),
            'cpf_cnpj' => '00000000000',
            'bloco' => 'A',
            'unidade' => '101',
            'condominio_id' => $condominioId,
            'perfil' => 'M', // Morador
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // 3. Create a dummy Admin User (Sindico)
        DB::table('usuarios')->insert([
            'nome' => 'Síndico Admin',
            'email' => 'admin@teste.com',
            'senha' => Hash::make('password123'),
            'cpf_cnpj' => '11111111111',
            'bloco' => 'B',
            'unidade' => '202',
            'condominio_id' => $condominioId,
            'perfil' => 'A', // Admin
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        
        // 4. Create dummy Boletos for Morador 101
        DB::table('boletos')->insert([
            'condominio_id' => $condominioId,
            'referencia' => '2026-03-01',
            'data_vencimento' => now()->addDays(5)->format('Y-m-d'),
            'valor' => '500.00',
            'bloco' => 'A',
            'unidade' => '101',
            'status' => 'Pendente',
            'data_envio' => now(),
            'numero_recibo' => '000001',
            'arquivo' => 'dummy_hash_123456',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        
        DB::table('boletos')->insert([
            'condominio_id' => $condominioId,
            'referencia' => '2026-02-01',
            'data_vencimento' => now()->subDays(25)->format('Y-m-d'),
            'valor' => '500.00',
            'bloco' => 'A',
            'unidade' => '101',
            'status' => 'Pago',
            'data_envio' => now(),
            'numero_recibo' => '000002',
            'arquivo' => 'dummy_hash_654321',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }
}
