<?php

namespace Tests\Feature;

use App\Models\Plano;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class PlanosTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Schema::create('planos', function ($table) {
            $table->id();
            $table->string('nome', 100);
            $table->string('slug', 50)->unique();
            $table->decimal('preco', 10, 2)->default(0);
            $table->integer('limite_unidades')->nullable();
            $table->integer('limite_armazenamento_mb')->nullable();
            $table->integer('limite_reservas_mes')->nullable();
            $table->text('recursos')->nullable();
            $table->boolean('ativo')->default(true);
            $table->timestamps();
        });
    }

    protected function tearDown(): void
    {
        Schema::dropIfExists('planos');
        parent::tearDown();
    }

    public function test_index_returns_active_planos(): void
    {
        Plano::create([
            'id' => 1,
            'nome' => 'Gratuito',
            'slug' => 'gratuito',
            'preco' => 0.00,
            'limite_unidades' => 15,
            'limite_armazenamento_mb' => 100,
            'limite_reservas_mes' => 15,
            'recursos' => json_encode(['onboarding' => true]),
            'ativo' => true,
        ]);

        Plano::create([
            'id' => 2,
            'nome' => 'Premium',
            'slug' => 'premium',
            'preco' => 99.90,
            'limite_unidades' => 200,
            'limite_armazenamento_mb' => 5120,
            'limite_reservas_mes' => null,
            'recursos' => json_encode(['regras_avancadas' => true]),
            'ativo' => true,
        ]);

        $response = $this->getJson('/api/v1/planos');

        $response->assertStatus(200);
        $response->assertJson([
            'error' => false,
        ]);
        $response->assertJsonCount(2, 'result');
        $response->assertJsonFragment(['slug' => 'gratuito']);
        $response->assertJsonFragment(['slug' => 'premium']);
    }

    public function test_index_returns_only_active_planos(): void
    {
        Plano::create([
            'id' => 1,
            'nome' => 'Gratuito',
            'slug' => 'gratuito',
            'preco' => 0.00,
            'ativo' => true,
        ]);

        Plano::create([
            'id' => 2,
            'nome' => 'Inativo',
            'slug' => 'inativo',
            'preco' => 10.00,
            'ativo' => false,
        ]);

        $response = $this->getJson('/api/v1/planos');

        $response->assertStatus(200);
        $response->assertJsonCount(1, 'result');
        $response->assertJsonFragment(['slug' => 'gratuito']);
        $response->assertJsonMissing(['slug' => 'inativo']);
    }
}
