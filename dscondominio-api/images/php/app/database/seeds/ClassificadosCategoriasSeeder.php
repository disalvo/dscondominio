<?php

use Illuminate\Database\Seeder;

class ClassificadosCategoriasSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run()
    {
        $cat = [
            'Alimentação', 'Animais', 'Brinquedos', 'Celulares e telefonia', 'Beleza e cosméticos', 'Eletrodomésticos',
            'Eletrônicos', 'Esportes e fitness', 'Imóveis', 'Informática', 'Jóias e relógios', 'Livros e revistas',
            'Móveis', 'Música', 'Outros', 'Roupas e vestuário', 'Serviços', 'Vagas de garagem', 'Veículos'
        ];

        foreach ($cat as $c) {
            DB::table('classificados_categorias')->insert([
                'nome' => $c,
                'created_at' => new \DateTime()
            ]);
        }
    }
}
