<?php

namespace Tests\Feature;

use App\Models\Usuario;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class UsuariosUpdateTemaTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Schema::create('usuarios', function ($table) {
            $table->integer('id', true);
            $table->string('nome', 50);
            $table->string('apelido', 50)->nullable();
            $table->string('email', 50);
            $table->string('email_adicional', 50)->nullable();
            $table->string('cpf_cnpj', 20);
            $table->string('senha', 80);
            $table->string('bloco', 10)->nullable();
            $table->string('unidade', 10)->nullable();
            $table->char('perfil', 1)->default('M');
            $table->integer('condominio_id')->nullable();
            $table->integer('empresa_id')->nullable();
            $table->boolean('email_boletos')->nullable()->default(true);
            $table->boolean('email_documentos')->nullable()->default(true);
            $table->boolean('email_reservas')->default(true);
            $table->boolean('importado')->nullable()->default(false);
            $table->string('codigo_unico', 20)->nullable()->default('0');
            $table->longText('atualizacao_cadastral')->nullable();
            $table->dateTime('created_at')->nullable();
            $table->dateTime('updated_at')->nullable();
            $table->string('api_token', 60)->nullable();
            $table->dateTime('api_token_validade')->nullable();
            $table->softDeletes();
            $table->string('tema', 10)->default('light');
        });

        DB::statement('CREATE VIEW v_condominio_usuario_logado AS SELECT condominio_id, empresa_id, api_token FROM usuarios WHERE api_token IS NOT NULL');
    }

    protected function tearDown(): void
    {
        DB::statement('DROP VIEW IF EXISTS v_condominio_usuario_logado');
        Schema::dropIfExists('usuarios');
        parent::tearDown();
    }

    private function createUsuario(array $overrides = []): Usuario
    {
        return Usuario::create(array_merge([
            'nome' => 'Test User',
            'email' => 'test@teste.com',
            'senha' => Hash::make('password123'),
            'cpf_cnpj' => '12345678901',
            'perfil' => 'M',
            'condominio_id' => 1,
            'empresa_id' => 1,
            'bloco' => 'A',
            'unidade' => '101',
            'api_token' => 'valid-token-123',
            'api_token_validade' => now()->addDay(),
            'tema' => 'light',
        ], $overrides));
    }

    public function test_it_updates_tema_to_dark_and_returns_success(): void
    {
        $usuario = $this->createUsuario();

        $response = $this->putJson("/api/v1/usuarios/updateTema/{$usuario->id}", [
            'tema' => 'dark',
        ], ['Authorization-Key' => 'valid-token-123']);

        $response->assertStatus(200);
        $response->assertJson([
            'error' => false,
            'result' => ['tema' => 'dark'],
        ]);

        $this->assertDatabaseHas('usuarios', [
            'id' => $usuario->id,
            'tema' => 'dark',
        ]);
    }

    public function test_it_updates_tema_to_light(): void
    {
        $usuario = $this->createUsuario(['tema' => 'dark']);

        $response = $this->putJson("/api/v1/usuarios/updateTema/{$usuario->id}", [
            'tema' => 'light',
        ], ['Authorization-Key' => 'valid-token-123']);

        $response->assertStatus(200);
        $response->assertJson([
            'error' => false,
            'result' => ['tema' => 'light'],
        ]);

        $this->assertDatabaseHas('usuarios', [
            'id' => $usuario->id,
            'tema' => 'light',
        ]);
    }

    public function test_it_rejects_invalid_tema_value(): void
    {
        $usuario = $this->createUsuario();

        $response = $this->putJson("/api/v1/usuarios/updateTema/{$usuario->id}", [
            'tema' => 'purple',
        ], ['Authorization-Key' => 'valid-token-123']);

        $response->assertStatus(422);
    }

    public function test_it_returns_error_when_user_does_not_exist(): void
    {
        $this->createUsuario();

        $response = $this->putJson('/api/v1/usuarios/updateTema/99999', [
            'tema' => 'dark',
        ], ['Authorization-Key' => 'valid-token-123']);

        $response->assertStatus(500);
        $response->assertJson(['error' => true]);
    }

    public function test_unauthenticated_request_is_rejected(): void
    {
        $usuario = $this->createUsuario();

        $response = $this->putJson("/api/v1/usuarios/updateTema/{$usuario->id}", [
            'tema' => 'dark',
        ]);

        $response->assertStatus(401);
    }

    public function test_show_returns_tema_field(): void
    {
        $usuario = $this->createUsuario(['tema' => 'dark']);

        $response = $this->getJson("/api/v1/usuario/{$usuario->id}", [
            'Authorization-Key' => 'valid-token-123',
        ]);

        $response->assertStatus(200);
        $response->assertJsonFragment(['tema' => 'dark']);
    }

    public function test_update_tema_then_show_reflects_change(): void
    {
        $usuario = $this->createUsuario(['tema' => 'light']);

        // Change tema to dark
        $this->putJson("/api/v1/usuarios/updateTema/{$usuario->id}", [
            'tema' => 'dark',
        ], ['Authorization-Key' => 'valid-token-123'])->assertStatus(200);

        $this->assertDatabaseHas('usuarios', [
            'id' => $usuario->id,
            'tema' => 'dark',
        ]);

        // Verify show endpoint returns updated tema
        $response = $this->getJson("/api/v1/usuario/{$usuario->id}", [
            'Authorization-Key' => 'valid-token-123',
        ]);

        $response->assertStatus(200);
        $response->assertJsonFragment(['tema' => 'dark']);
    }
}
