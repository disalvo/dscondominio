<?php

namespace Tests\Feature;

use App\Models\Usuario;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class UsuariosUpdateTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Schema::create('condominios', function ($table) {
            $table->integer('id', true);
            $table->string('nome', 100);
            $table->string('cnpj', 20)->nullable();
            $table->string('endereco', 200)->nullable();
            $table->string('telefone', 20)->nullable();
            $table->string('email', 100)->nullable();
            $table->integer('empresa_id')->nullable();
            $table->dateTime('created_at')->nullable();
            $table->dateTime('updated_at')->nullable();
            $table->softDeletes();
        });

        Schema::create('empresas', function ($table) {
            $table->integer('id', true);
            $table->string('nome', 100);
            $table->string('cnpj', 20)->nullable();
            $table->dateTime('created_at')->nullable();
            $table->dateTime('updated_at')->nullable();
        });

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
        });

        Schema::table('usuarios', function ($table) {
            $table->string('password_reset_token', 100)->nullable();
            $table->dateTime('password_reset_expires_at')->nullable();
            $table->dateTime('password_reset_requested_at')->nullable();
            $table->boolean('login_blocked')->default(false);
        });

        // Create the view that Controller constructor queries
        DB::statement('CREATE VIEW v_condominio_usuario_logado AS SELECT condominio_id, empresa_id, api_token FROM usuarios WHERE api_token IS NOT NULL');
    }

    protected function tearDown(): void
    {
        Schema::dropIfExists('usuarios');
        Schema::dropIfExists('condominios');
        Schema::dropIfExists('empresas');
        parent::tearDown();
    }

    private function createUsuario(array $overrides = []): Usuario
    {
        // Create condominio and empresa if needed
        DB::table('condominios')->insertOrIgnore([
            'id' => 1, 'nome' => 'Condomínio Teste', 'empresa_id' => 1,
            'created_at' => now(), 'updated_at' => now()
        ]);
        DB::table('condominios')->insertOrIgnore([
            'id' => 2, 'nome' => 'Condomínio Teste 2', 'empresa_id' => 1,
            'created_at' => now(), 'updated_at' => now()
        ]);
        DB::table('empresas')->insertOrIgnore([
            'id' => 1, 'nome' => 'Empresa Teste',
            'created_at' => now(), 'updated_at' => now()
        ]);

        return Usuario::create(array_merge([
            'nome' => 'Morador Original',
            'email' => 'morador@teste.com',
            'senha' => Hash::make('password123'),
            'cpf_cnpj' => '12345678901',
            'perfil' => 'M',
            'condominio_id' => 1,
            'empresa_id' => 1,
            'bloco' => 'A',
            'unidade' => '101',
            'api_token' => 'valid-token-123',
            'api_token_validade' => now()->addDay(),
        ], $overrides));
    }

    /**
     * Bug #13: PUT /v1/usuarios/{id} apenas com { nome } não deve retornar 500.
     * Campos não enviados devem ser preservados.
     */
    public function test_update_with_only_nome_preserves_other_fields(): void
    {
        $usuario = $this->createUsuario();

        $response = $this->putJson("/api/v1/usuarios/{$usuario->id}", [
            'nome' => 'Morador de Teste X',
        ], ['Authorization-Key' => 'valid-token-123']);

        $response->assertStatus(200);
        $response->assertJson(['error' => false]);

        $this->assertDatabaseHas('usuarios', [
            'id' => $usuario->id,
            'nome' => 'MORADOR DE TESTE X',
            'email' => 'morador@teste.com',
            'cpf_cnpj' => '12345678901',
            'bloco' => 'A',
            'unidade' => '101',
            'condominio_id' => 1,
            'perfil' => 'M',
        ]);
    }

    /**
     * Update completo (payload com todos os campos) deve continuar funcionando.
     * Proteção de regressão para o fluxo admin (UsersList.tsx).
     */
    public function test_update_with_full_payload_updates_all_fields(): void
    {
        $usuario = $this->createUsuario();

        $response = $this->putJson("/api/v1/usuarios/{$usuario->id}", [
            'nome' => 'Novo Nome',
            'email' => 'novo@teste.com',
            'cpf_cnpj' => '98765432100',
            'bloco' => 'B',
            'unidade' => '202',
            'condominioId' => 2,
            'perfil' => 'S',
            'senha' => 'NovaSenha@123',
        ], ['Authorization-Key' => 'valid-token-123']);

        $response->assertStatus(200);
        $response->assertJson(['error' => false]);

        $this->assertDatabaseHas('usuarios', [
            'id' => $usuario->id,
            'nome' => 'NOVO NOME',
            'email' => 'novo@teste.com',
            'cpf_cnpj' => '987.654.321-00',
            'bloco' => 'B',
            'unidade' => '202',
            'condominio_id' => 2,
            'perfil' => 'S',
        ]);

        // Senha deve ter sido alterada (hash diferente)
        $this->assertFalse(Hash::check('password123', $usuario->fresh()->senha));
        $this->assertTrue(Hash::check('NovaSenha@123', $usuario->fresh()->senha));
    }

    /**
     * Update de senha vazia / omitida não deve sobrescrever a senha existente.
     */
    public function test_update_without_senha_keeps_existing_password(): void
    {
        $usuario = $this->createUsuario();

        $response = $this->putJson("/api/v1/usuarios/{$usuario->id}", [
            'nome' => 'Outro Nome',
        ], ['Authorization-Key' => 'valid-token-123']);

        $response->assertStatus(200);
        $this->assertTrue(Hash::check('password123', $usuario->fresh()->senha));
    }

    /**
     * Update com bloco vazio deve limpar o campo bloco.
     */
    public function test_update_with_empty_bloco_clears_field(): void
    {
        $usuario = $this->createUsuario();

        $response = $this->putJson("/api/v1/usuarios/{$usuario->id}", [
            'bloco' => '',
        ], ['Authorization-Key' => 'valid-token-123']);

        $response->assertStatus(200);
        $this->assertDatabaseHas('usuarios', [
            'id' => $usuario->id,
            'bloco' => null,
        ]);
    }

    /**
     * Id inexistente deve retornar erro tratado (nao 500 com "call to member on null").
     */
    public function test_update_with_nonexistent_id_returns_error(): void
    {
        // Create a valid user first
        $usuario = $this->createUsuario(['id' => 100]);
        $response = $this->putJson('/api/v1/usuarios/99999', [
            'nome' => 'Qualquer',
        ], ['Authorization-Key' => 'valid-token-123']);

        $response->assertStatus(500);
        $response->assertJson(['error' => true]);
    }

    /**
     * Update com apenas bloco e unidade deve preservar outros campos.
     */
    public function test_update_with_only_bloco_and_unidade_preserves_other_fields(): void
    {
        $usuario = $this->createUsuario();

        $response = $this->putJson("/api/v1/usuarios/{$usuario->id}", [
            'bloco' => 'C',
            'unidade' => '303',
        ], ['Authorization-Key' => 'valid-token-123']);

        $response->assertStatus(200);
        $response->assertJson(['error' => false]);

        $this->assertDatabaseHas('usuarios', [
            'id' => $usuario->id,
            'nome' => 'Morador Original',
            'email' => 'morador@teste.com',
            'cpf_cnpj' => '12345678901',
            'bloco' => 'C',
            'unidade' => '303',
            'condominio_id' => 1,
            'perfil' => 'M',
        ]);
    }
}
