<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use App\Models\Condominio;
use App\Models\Usuario;

class DocumentosSeeder extends Seeder
{
    public function run()
    {
        $condominio = Condominio::first();
        $admin = Usuario::where('email', 'admin@teste.com')->first();

        if (!$condominio || !$admin) {
            $this->command->info('Condomínio ou Admin não encontrados. Execute o TestUserSeeder primeiro.');
            return;
        }

        $condId = $condominio->id;

        // 1. Create document types (skip if slug already exists)
        $tipos = [
            ['nome' => 'Ata',              'slug' => 'ata'],
            ['nome' => 'Comunicado',       'slug' => 'comunicado'],
            ['nome' => 'Balancete',        'slug' => 'balancete'],
            ['nome' => 'Convenção',        'slug' => 'convencao'],
            ['nome' => 'Contrato',         'slug' => 'contratos'],
            ['nome' => 'Extrato Diário',   'slug' => 'extrato_diario'],
            ['nome' => 'Regulamento Interno', 'slug' => 'regulamento_interno'],
            ['nome' => 'Pasta',            'slug' => 'pastas'],
        ];

        $tipoIds = [];
        foreach ($tipos as $t) {
            $existing = DB::table('tipos_documentos')->where('slug', $t['slug'])->first();
            if ($existing) {
                $tipoIds[$t['slug']] = $existing->id;
            } else {
                $tipoIds[$t['slug']] = DB::table('tipos_documentos')->insertGetId([
                    'nome' => $t['nome'],
                    'slug' => $t['slug'],
                    'ativo' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }

        $this->command->info('Tipos de documento verificados/criados.');

        // 2. Create arquivos (mock — no real files)
        $arquivosData = [
            // Atas
            ['arquivo' => 'ata_assembleia_ordinaria_2026.pdf',        'hash' => 'ata_ordinaria_hash',      'extensao' => 'pdf', 'tamanho' => 4500],
            ['arquivo' => 'ata_assembleia_extraordinaria_2025.pdf',   'hash' => 'ata_extra_hash',          'extensao' => 'pdf', 'tamanho' => 3200],
            // Comunicados
            ['arquivo' => 'aviso_garagem_2026.pdf',                   'hash' => 'aviso_garagem_hash',      'extensao' => 'pdf', 'tamanho' => 1024],
            ['arquivo' => 'regimento_piscina_2026.pdf',               'hash' => 'reg_piscina_hash',        'extensao' => 'pdf', 'tamanho' => 2048],
            ['arquivo' => 'coleta_seletiva_orientacoes.pdf',          'hash' => 'coleta_hash',             'extensao' => 'pdf', 'tamanho' => 1500],
            // Balancetes
            ['arquivo' => 'balancete_fevereiro_2026.pdf',             'hash' => 'balancete_fev_hash',      'extensao' => 'pdf', 'tamanho' => 6700],
            ['arquivo' => 'balancete_janeiro_2026.pdf',               'hash' => 'balancete_jan_hash',      'extensao' => 'pdf', 'tamanho' => 5900],
            // Convenção
            ['arquivo' => 'convencao_condominio_2020.pdf',            'hash' => 'convencao_hash',          'extensao' => 'pdf', 'tamanho' => 12000],
            // Contratos
            ['arquivo' => 'contrato_manutencao_elevador.pdf',         'hash' => 'contrato_elevador_hash',  'extensao' => 'pdf', 'tamanho' => 3400],
            ['arquivo' => 'contrato_limpeza_predial.pdf',             'hash' => 'contrato_limpeza_hash',   'extensao' => 'pdf', 'tamanho' => 2800],
            // Extrato Diário
            ['arquivo' => 'extrato_diario_2026_03_18.pdf',            'hash' => 'extrato_18_hash',         'extensao' => 'pdf', 'tamanho' => 890],
            ['arquivo' => 'extrato_diario_2026_03_19.pdf',            'hash' => 'extrato_19_hash',         'extensao' => 'pdf', 'tamanho' => 920],
            // Regulamento Interno
            ['arquivo' => 'regulamento_interno_completo.pdf',         'hash' => 'reg_interno_hash',        'extensao' => 'pdf', 'tamanho' => 8500],
            // Pastas
            ['arquivo' => 'projeto_elétrico_reforma.pdf',             'hash' => 'projeto_eletrico_hash',   'extensao' => 'pdf', 'tamanho' => 15000],
            ['arquivo' => 'planta_baixa_prédio.pdf',                  'hash' => 'planta_baixa_hash',       'extensao' => 'pdf', 'tamanho' => 22000],
        ];

        $arquivoIds = [];
        foreach ($arquivosData as $a) {
            $existing = DB::table('arquivos')->where('hash', $a['hash'])->first();
            if ($existing) {
                $arquivoIds[$a['hash']] = $existing->id;
            } else {
                $arquivoIds[$a['hash']] = DB::table('arquivos')->insertGetId([
                    'arquivo' => $a['arquivo'],
                    'hash' => $a['hash'],
                    'extensao' => $a['extensao'],
                    'tamanho' => $a['tamanho'],
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }

        $this->command->info('Arquivos mock criados.');

        // 3. Create documents
        $docs = [
            // Atas
            ['titulo' => 'Ata da Assembleia Geral Ordinária — 15/03/2026',         'slug' => 'ata',              'arquivo' => 'ata_ordinaria_hash',     'dias_atras' => 2],
            ['titulo' => 'Ata da Assembleia Extraordinária — Reforma Fachada',     'slug' => 'ata',              'arquivo' => 'ata_extra_hash',         'dias_atras' => 30],
            // Comunicados
            ['titulo' => 'Limpeza Anual da Garagem — Cronograma',                  'slug' => 'comunicado',       'arquivo' => 'aviso_garagem_hash',     'dias_atras' => 3],
            ['titulo' => 'Novas Regras para Uso da Piscina',                       'slug' => 'comunicado',       'arquivo' => 'reg_piscina_hash',       'dias_atras' => 7],
            ['titulo' => 'Orientações sobre Coleta Seletiva',                      'slug' => 'comunicado',       'arquivo' => 'coleta_hash',            'dias_atras' => 10],
            // Balancetes
            ['titulo' => 'Balancete — Fevereiro/2026',                             'slug' => 'balancete',        'arquivo' => 'balancete_fev_hash',     'dias_atras' => 5],
            ['titulo' => 'Balancete — Janeiro/2026',                               'slug' => 'balancete',        'arquivo' => 'balancete_jan_hash',     'dias_atras' => 35],
            // Convenção
            ['titulo' => 'Convenção do Condomínio (Registrada em Cartório)',       'slug' => 'convencao',        'arquivo' => 'convencao_hash',         'dias_atras' => 365],
            // Contratos
            ['titulo' => 'Contrato de Manutenção de Elevadores — 2026',            'slug' => 'contratos',        'arquivo' => 'contrato_elevador_hash', 'dias_atras' => 15],
            ['titulo' => 'Contrato de Prestação de Serviços de Limpeza',           'slug' => 'contratos',        'arquivo' => 'contrato_limpeza_hash',  'dias_atras' => 20],
            // Extrato Diário
            ['titulo' => 'Extrato Diário — 18/03/2026',                            'slug' => 'extrato_diario',   'arquivo' => 'extrato_18_hash',        'dias_atras' => 1],
            ['titulo' => 'Extrato Diário — 19/03/2026',                            'slug' => 'extrato_diario',   'arquivo' => 'extrato_19_hash',        'dias_atras' => 0],
            // Regulamento Interno
            ['titulo' => 'Regulamento Interno — Versão Completa',                  'slug' => 'regulamento_interno', 'arquivo' => 'reg_interno_hash',     'dias_atras' => 180],
            // Pastas
            ['titulo' => 'Projeto Elétrico — Reforma do Salão de Festas',          'slug' => 'pastas',          'arquivo' => 'projeto_eletrico_hash',  'dias_atras' => 60],
            ['titulo' => 'Planta Baixa — Blocos A e B',                            'slug' => 'pastas',          'arquivo' => 'planta_baixa_hash',      'dias_atras' => 90],
        ];

        foreach ($docs as $d) {
            DB::table('documentos')->insert([
                'titulo' => $d['titulo'],
                'tipo_id' => $tipoIds[$d['slug']],
                'condominio_id' => $condId,
                'arquivo_id' => $arquivoIds[$d['arquivo']],
                'email_enviado' => 1,
                'created_at' => now()->subDays($d['dias_atras']),
                'updated_at' => now()->subDays($d['dias_atras']),
            ]);
        }

        $this->command->info(count($docs) . ' documentos de exemplo inseridos com sucesso.');
    }
}
