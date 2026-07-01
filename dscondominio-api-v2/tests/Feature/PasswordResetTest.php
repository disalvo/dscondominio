<?php

namespace Tests\Feature;

use App\Models\Usuario;
use Carbon\Carbon;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class PasswordResetTest extends TestCase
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

        Mail::fake();
    }

    protected function tearDown(): void
    {
        Schema::dropIfExists('usuarios');
        parent::tearDown();
    }

    public function test_forgot_with_existing_email_returns_generic_message(): void
    {
        Usuario::create([
            'nome' => 'Test User',
            'email' => 'test@example.com',
            'senha' => Hash::make('password'),
            'cpf_cnpj' => '00000000000',
            'perfil' => 'M',
            'condominio_id' => 1,
        ]);

        $response = $this->postJson('/api/v1/password/forgot', [
            'email' => 'test@example.com',
        ]);

        $response->assertStatus(200);
        $response->assertJson([
            'error' => false,
            'msg' => 'Se o e-mail existir na base, você receberá um link para criar uma nova senha.',
        ]);
    }

    public function test_forgot_with_nonexistent_email_returns_same_generic_message(): void
    {
        $response = $this->postJson('/api/v1/password/forgot', [
            'email' => 'nonexistent@example.com',
        ]);

        $response->assertStatus(200);
        $response->assertJson([
            'error' => false,
            'msg' => 'Se o e-mail existir na base, você receberá um link para criar uma nova senha.',
        ]);
    }

    public function test_forgot_rate_limit_returns_429(): void
    {
        Usuario::create([
            'nome' => 'Test User',
            'email' => 'test@example.com',
            'senha' => Hash::make('password'),
            'cpf_cnpj' => '00000000000',
            'perfil' => 'M',
            'condominio_id' => 1,
            'password_reset_requested_at' => Carbon::now()->subMinutes(5),
        ]);

        $response = $this->postJson('/api/v1/password/forgot', [
            'email' => 'test@example.com',
        ]);

        $response->assertStatus(429);
        $response->assertJson([
            'error' => true,
        ]);
    }

    public function test_forgot_after_30_minutes_allows_new_request(): void
    {
        Usuario::create([
            'nome' => 'Test User',
            'email' => 'test@example.com',
            'senha' => Hash::make('password'),
            'cpf_cnpj' => '00000000000',
            'perfil' => 'M',
            'condominio_id' => 1,
            'password_reset_requested_at' => Carbon::now()->subMinutes(31),
        ]);

        $response = $this->postJson('/api/v1/password/forgot', [
            'email' => 'test@example.com',
        ]);

        $response->assertStatus(200);
        $response->assertJson([
            'error' => false,
        ]);
    }

    public function test_forgot_blocks_login_and_sets_token(): void
    {
        $usuario = Usuario::create([
            'nome' => 'Test User',
            'email' => 'test@example.com',
            'senha' => Hash::make('password'),
            'cpf_cnpj' => '00000000000',
            'perfil' => 'M',
            'condominio_id' => 1,
        ]);

        $this->postJson('/api/v1/password/forgot', [
            'email' => 'test@example.com',
        ]);

        $usuario->refresh();

        $this->assertNotNull($usuario->password_reset_token);
        $this->assertNotNull($usuario->password_reset_expires_at);
        $this->assertNotNull($usuario->password_reset_requested_at);
        $this->assertTrue($usuario->login_blocked);
    }

    public function test_login_blocked_flag(): void
    {
        Usuario::create([
            'nome' => 'Test User',
            'email' => 'test@example.com',
            'senha' => Hash::make('password'),
            'cpf_cnpj' => '00000000000',
            'perfil' => 'M',
            'condominio_id' => 1,
            'login_blocked' => true,
        ]);

        $usuario = Usuario::where('email', 'test@example.com')->first();
        $this->assertTrue($usuario->login_blocked);
    }

    public function test_reset_with_valid_token_changes_password(): void
    {
        $token = 'valid_reset_token_12345';

        $usuario = Usuario::create([
            'nome' => 'Test User',
            'email' => 'test@example.com',
            'senha' => Hash::make('old_password'),
            'cpf_cnpj' => '00000000000',
            'perfil' => 'M',
            'condominio_id' => 1,
            'password_reset_token' => $token,
            'password_reset_expires_at' => Carbon::now()->addHour(),
            'password_reset_requested_at' => Carbon::now(),
            'login_blocked' => true,
        ]);

        $response = $this->postJson('/api/v1/password/reset', [
            'token' => $token,
            'senha' => 'New@123456',
        ]);

        $response->assertStatus(200);
        $response->assertJson([
            'error' => false,
            'msg' => 'Senha alterada com sucesso.',
        ]);

        $usuario->refresh();

        $this->assertTrue(Hash::check('New@123456', $usuario->senha));
        $this->assertNull($usuario->password_reset_token);
        $this->assertNull($usuario->password_reset_expires_at);
        $this->assertNull($usuario->password_reset_requested_at);
        $this->assertFalse($usuario->login_blocked);
    }

    public function test_reset_with_invalid_token_returns_error(): void
    {
        $response = $this->postJson('/api/v1/password/reset', [
            'token' => 'invalid_token',
            'senha' => 'New@123456',
        ]);

        $response->assertStatus(400);
        $response->assertJson([
            'error' => true,
        ]);
    }

    public function test_reset_with_expired_token_returns_error(): void
    {
        $token = 'expired_token_12345';

        Usuario::create([
            'nome' => 'Test User',
            'email' => 'test@example.com',
            'senha' => Hash::make('old_password'),
            'cpf_cnpj' => '00000000000',
            'perfil' => 'M',
            'condominio_id' => 1,
            'password_reset_token' => $token,
            'password_reset_expires_at' => Carbon::now()->subHour(),
            'password_reset_requested_at' => Carbon::now()->subHours(2),
            'login_blocked' => true,
        ]);

        $response = $this->postJson('/api/v1/password/reset', [
            'token' => $token,
            'senha' => 'New@123456',
        ]);

        $response->assertStatus(400);
        $response->assertJson([
            'error' => true,
        ]);
    }

    public function test_reset_with_weak_password_returns_validation_error(): void
    {
        $token = 'valid_token_weak_password';

        Usuario::create([
            'nome' => 'Test User',
            'email' => 'test@example.com',
            'senha' => Hash::make('old_password'),
            'cpf_cnpj' => '00000000000',
            'perfil' => 'M',
            'condominio_id' => 1,
            'password_reset_token' => $token,
            'password_reset_expires_at' => Carbon::now()->addHour(),
            'password_reset_requested_at' => Carbon::now(),
            'login_blocked' => true,
        ]);

        $response = $this->postJson('/api/v1/password/reset', [
            'token' => $token,
            'senha' => 'fraco',
        ]);

        $response->assertStatus(422);
    }

    public function test_reset_with_valid_token_unblocks_user(): void
    {
        $token = 'unblock_token_12345';

        $usuario = Usuario::create([
            'nome' => 'Test User',
            'email' => 'test@example.com',
            'senha' => Hash::make('old_password'),
            'cpf_cnpj' => '00000000000',
            'perfil' => 'M',
            'condominio_id' => 1,
            'password_reset_token' => $token,
            'password_reset_expires_at' => Carbon::now()->addHour(),
            'password_reset_requested_at' => Carbon::now(),
            'login_blocked' => true,
        ]);

        $this->postJson('/api/v1/password/reset', [
            'token' => $token,
            'senha' => 'New@123456',
        ]);

        $usuario->refresh();
        $this->assertFalse($usuario->login_blocked);
        $this->assertTrue(Hash::check('New@123456', $usuario->senha));
    }
}
