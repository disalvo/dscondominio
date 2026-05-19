<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use App\Models\TipoDocumento;
use App\Models\Documento;
use App\Models\Arquivo;
use App\Models\Condominio;
use App\Models\Usuario;
use Illuminate\Support\Str;

class ComunicadosSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run()
    {
        $condominio = Condominio::first();
        $admin = Usuario::where('email', 'admin@teste.com')->first();

        if (!$condominio || !$admin) {
            $this->command->info('Condomínio ou Admin não encontrados. Execute o TestUserSeeder primeiro.');
            return;
        }

        // 1. Criar Tipos de Documentos (tabela só tem: nome, slug, ativo, created_at, updated_at)
        $tipoDocId = DB::table('tipos_documentos')->insertGetId([
            'nome' => 'Comunicado',
            'slug' => 'comunicado',
            'ativo' => true,
            'created_at' => now(),
            'updated_at' => now()
        ]);

        $tipoAtaId = DB::table('tipos_documentos')->insertGetId([
            'nome' => 'Ata',
            'slug' => 'ata',
            'ativo' => true,
            'created_at' => now(),
            'updated_at' => now()
        ]);

        $tipoBalanceteId = DB::table('tipos_documentos')->insertGetId([
            'nome' => 'Balancete',
            'slug' => 'balancete',
            'ativo' => true,
            'created_at' => now(),
            'updated_at' => now()
        ]);

        $this->command->info("Criados tipos de documento: Comunicado, Ata, Balancete.");

        // 2. Criar registos de arquivos (colunas reais: arquivo, hash, extensao, tamanho)
        $arquivo1Id = DB::table('arquivos')->insertGetId([
            'arquivo' => 'aviso_garagem_2026.pdf',
            'hash' => 'hash_garagem_mock',
            'extensao' => 'pdf',
            'tamanho' => 1024,
            'created_at' => now(),
            'updated_at' => now()
        ]);

        $arquivo2Id = DB::table('arquivos')->insertGetId([
            'arquivo' => 'regimento_interno_aviso.pdf',
            'hash' => 'hash_regimento_mock',
            'extensao' => 'pdf',
            'tamanho' => 2048,
            'created_at' => now(),
            'updated_at' => now()
        ]);

        $arquivoAtaId = DB::table('arquivos')->insertGetId([
            'arquivo' => 'ata_assembleia_ordinaria_2026.pdf',
            'hash' => 'hash_ata_mock',
            'extensao' => 'pdf',
            'tamanho' => 4500,
            'created_at' => now(),
            'updated_at' => now()
        ]);

        $arquivoBalanceteId = DB::table('arquivos')->insertGetId([
            'arquivo' => 'balancete_fevereiro_2026.pdf',
            'hash' => 'hash_balancete_mock',
            'extensao' => 'pdf',
            'tamanho' => 6700,
            'created_at' => now(),
            'updated_at' => now()
        ]);

        // 3. Inserir Documentos (tabela: titulo, email_enviado, tipo_id, condominio_id, arquivo_id)
        DB::table('documentos')->insert([
            [
                'titulo' => 'Limpeza da Garagem Anual',
                'tipo_id' => $tipoDocId,
                'condominio_id' => $condominio->id,
                'arquivo_id' => $arquivo1Id,
                'email_enviado' => 1,
                'created_at' => now()->subDays(2),
                'updated_at' => now()->subDays(2)
            ],
            [
                'titulo' => 'Aviso Sobre Regras da Piscina',
                'tipo_id' => $tipoDocId,
                'condominio_id' => $condominio->id,
                'arquivo_id' => $arquivo2Id,
                'email_enviado' => 1,
                'created_at' => now()->subDays(5),
                'updated_at' => now()->subDays(5)
            ],
            [
                'titulo' => 'Ata da Assembleia Geral Ordinária',
                'tipo_id' => $tipoAtaId,
                'condominio_id' => $condominio->id,
                'arquivo_id' => $arquivoAtaId,
                'email_enviado' => 1,
                'created_at' => now()->subDays(10),
                'updated_at' => now()->subDays(10)
            ],
            [
                'titulo' => 'Fechamento Contábil Fev/2026',
                'tipo_id' => $tipoBalanceteId,
                'condominio_id' => $condominio->id,
                'arquivo_id' => $arquivoBalanceteId,
                'email_enviado' => 1,
                'created_at' => now()->subDays(3),
                'updated_at' => now()->subDays(3)
            ]
        ]);

        $this->command->info("Documentos de mock inseridos com sucesso.");
    }
}
