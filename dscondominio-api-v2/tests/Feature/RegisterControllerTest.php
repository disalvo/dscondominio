<?php

namespace Tests\Feature;

use App\Models\Condominio;
use App\Models\CondominioInvite;
use App\Models\SindicoCondominios;
use App\Models\Usuario;
use Carbon\Carbon;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class RegisterControllerTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Schema::create('condominios', function ($table) {
            $table->integer('id', true);
            $table->string('nome');
            $table->string('cnpj', 14)->nullable();
            $table->string('imagem')->nullable();
            $table->string('endereco');
            $table->string('numero', 10)->nullable();
            $table->string('bairro', 45)->nullable();
            $table->char('uf', 2);
            $table->string('cidade', 100);
            $table->char('cep', 8);
            $table->integer('codigo_banco')->nullable();
            $table->integer('carteira')->nullable();
            $table->integer('agencia')->nullable();
            $table->integer('agencia_dv')->nullable();
            $table->integer('conta_corrente')->nullable();
            $table->integer('conta_corrente_dv')->nullable();
            $table->decimal('multa_atraso', 10)->nullable();
            $table->decimal('juros_mes', 10)->nullable();
            $table->string('codigo_erp', 4)->nullable();
            $table->boolean('gerar_boletos')->nullable();
            $table->text('config')->nullable();
            $table->integer('empresa_id')->nullable();
            $table->dateTime('created_at');
            $table->dateTime('updated_at');
            $table->softDeletes();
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

        Schema::create('sindico_condominios', function ($table) {
            $table->integer('id', true);
            $table->integer('usuario_id');
            $table->integer('condominio_id');
            $table->boolean('padrao')->default(false);
        });

        Schema::create('condominio_invites', function ($table) {
            $table->id();
            $table->integer('condominio_id');
            $table->string('token', 64)->unique();
            $table->string('email_sindico');
            $table->dateTime('expires_at');
            $table->boolean('used')->default(false);
            $table->timestamps();
        });
    }

    protected function tearDown(): void
    {
        Schema::dropIfExists('condominio_invites');
        Schema::dropIfExists('sindico_condominios');
        Schema::dropIfExists('usuarios');
        Schema::dropIfExists('condominios');
        parent::tearDown();
    }

    private function validCondominioData(): array
    {
        return [
            'nome' => 'Sindico Teste',
            'email' => 'sindico@teste.com',
            'senha' => 'Senha@123',
            'cpf_cnpj' => '12345678901',
            'cep' => '01234567',
            'condominio_nome' => 'Condominio Teste',
            'endereco' => 'Rua das Flores',
            'numero' => '123',
            'bairro' => 'Centro',
            'cidade' => 'São Paulo',
            'uf' => 'SP',
            'bloco' => 'A',
            'unidade' => '101',
        ];
    }

    public function test_register_condominio_happy_path(): void
    {
        $response = $this->postJson('/api/v1/auth/register-condominio', $this->validCondominioData());

        $response->assertStatus(201);
        $response->assertJsonStructure([
            'error',
            'result' => [
                'usuario' => ['id', 'nome', 'email', 'perfil', 'condominio_id', 'bloco', 'unidade'],
                'condominio' => ['id', 'nome', 'endereco', 'numero', 'bairro', 'cidade', 'uf', 'cep'],
                'invite_link',
            ],
        ]);
        $response->assertJson([
            'error' => false,
        ]);

        $this->assertDatabaseHas('usuarios', [
            'email' => 'sindico@teste.com',
            'perfil' => 'S',
            'condominio_id' => $response->json('result.condominio.id'),
        ]);

        $this->assertDatabaseHas('condominios', [
            'nome' => 'Condominio Teste',
            'cep' => '01234567',
        ]);

        $this->assertDatabaseHas('sindico_condominios', [
            'usuario_id' => $response->json('result.usuario.id'),
            'condominio_id' => $response->json('result.condominio.id'),
            'padrao' => true,
        ]);

        $this->assertDatabaseHas('condominio_invites', [
            'condominio_id' => $response->json('result.condominio.id'),
            'used' => false,
        ]);

        $inviteLink = $response->json('result.invite_link');
        $this->assertStringContainsString('/register-morador/', $inviteLink);

        $usuario = Usuario::where('email', 'sindico@teste.com')->first();
        $this->assertNotNull($usuario);
        $this->assertTrue(Hash::check('Senha@123', $usuario->senha));
    }

    public function test_register_condominio_duplicate_cep_numero(): void
    {
        $this->postJson('/api/v1/auth/register-condominio', $this->validCondominioData());

        $response = $this->postJson('/api/v1/auth/register-condominio', $this->validCondominioData());

        $response->assertStatus(422);
        $response->assertJson([
            'error' => true,
            'msg' => 'Já existe um condomínio cadastrado com este CEP e número.',
        ]);
    }

    public function test_register_condominio_invalid_data(): void
    {
        $response = $this->postJson('/api/v1/auth/register-condominio', []);

        $response->assertStatus(422);
    }

    public function test_invite_info_valid_token(): void
    {
        $registerResponse = $this->postJson('/api/v1/auth/register-condominio', $this->validCondominioData());

        $inviteLink = $registerResponse->json('result.invite_link');
        $token = last(explode('/', $inviteLink));

        $response = $this->getJson("/api/v1/auth/invite-info/{$token}");

        $response->assertStatus(200);
        $response->assertJson([
            'error' => false,
            'result' => [
                'condominio' => [
                    'nome' => 'Condominio Teste',
                    'cep' => '01234567',
                    'numero' => '123',
                    'localidade' => 'São Paulo',
                    'uf' => 'SP',
                ],
                'email_sindico' => 'sindico@teste.com',
            ],
        ]);
        $response->assertJsonStructure([
            'error',
            'result' => [
                'condominio' => ['id', 'nome', 'cep', 'numero', 'localidade', 'uf'],
                'email_sindico',
            ],
        ]);
    }

    public function test_invite_info_invalid_token(): void
    {
        $response = $this->getJson('/api/v1/auth/invite-info/token_invalido');

        $response->assertStatus(404);
        $response->assertJson([
            'error' => true,
            'msg' => 'Token de convite inválido.',
        ]);
    }

    public function test_invite_info_expired_token(): void
    {
        $registerResponse = $this->postJson('/api/v1/auth/register-condominio', $this->validCondominioData());
        $condominioId = $registerResponse->json('result.condominio.id');
        $inviteLink = $registerResponse->json('result.invite_link');
        $token = last(explode('/', $inviteLink));

        CondominioInvite::where('token', $token)->update([
            'expires_at' => Carbon::now()->subDay(),
        ]);

        $response = $this->getJson("/api/v1/auth/invite-info/{$token}");

        $response->assertStatus(400);
        $response->assertJson([
            'error' => true,
            'msg' => 'Este convite expirou.',
        ]);
    }

    public function test_register_morador_happy_path(): void
    {
        $registerResponse = $this->postJson('/api/v1/auth/register-condominio', $this->validCondominioData());
        $inviteLink = $registerResponse->json('result.invite_link');
        $token = last(explode('/', $inviteLink));
        $condominioId = $registerResponse->json('result.condominio.id');

        $response = $this->postJson('/api/v1/auth/register-morador', [
            'nome' => 'Joao Morador',
            'email' => 'joao@morador.com',
            'senha' => 'Senha@123',
            'cpf_cnpj' => '98765432100',
            'token' => $token,
            'bloco' => 'A',
            'unidade' => '201',
        ]);

        $response->assertStatus(201);
        $response->assertJsonStructure([
            'error',
            'result' => [
                'usuario' => ['id', 'nome', 'email', 'perfil', 'condominio_id', 'bloco', 'unidade'],
                'api_token',
                'condominio' => ['id', 'nome'],
            ],
        ]);
        $response->assertJson([
            'error' => false,
            'result' => [
                'usuario' => [
                    'nome' => 'Joao Morador',
                    'email' => 'joao@morador.com',
                    'perfil' => 'M',
                    'condominio_id' => $condominioId,
                    'bloco' => 'A',
                    'unidade' => '201',
                ],
                'condominio' => [
                    'id' => $condominioId,
                    'nome' => 'Condominio Teste',
                ],
            ],
        ]);

        $this->assertDatabaseHas('usuarios', [
            'email' => 'joao@morador.com',
            'perfil' => 'M',
            'condominio_id' => $condominioId,
        ]);

        $invite = CondominioInvite::where('token', $token)->first();
        $this->assertTrue($invite->used);

        $usuario = Usuario::where('email', 'joao@morador.com')->first();
        $this->assertTrue(Hash::check('Senha@123', $usuario->senha));
    }

    public function test_register_morador_invalid_token(): void
    {
        $response = $this->postJson('/api/v1/auth/register-morador', [
            'nome' => 'Joao Morador',
            'email' => 'joao@morador.com',
            'senha' => 'Senha@123',
            'token' => 'token_invalido',
            'bloco' => 'A',
            'unidade' => '201',
        ]);

        $response->assertStatus(404);
        $response->assertJson([
            'error' => true,
            'msg' => 'Token de convite inválido.',
        ]);
    }

    public function test_register_morador_token_already_used(): void
    {
        $registerResponse = $this->postJson('/api/v1/auth/register-condominio', $this->validCondominioData());
        $inviteLink = $registerResponse->json('result.invite_link');
        $token = last(explode('/', $inviteLink));

        CondominioInvite::where('token', $token)->update(['used' => true]);

        $response = $this->postJson('/api/v1/auth/register-morador', [
            'nome' => 'Joao Morador',
            'email' => 'joao@morador.com',
            'senha' => 'Senha@123',
            'token' => $token,
            'bloco' => 'A',
            'unidade' => '201',
        ]);

        $response->assertStatus(400);
        $response->assertJson([
            'error' => true,
            'msg' => 'Este convite já foi utilizado.',
        ]);
    }

    public function test_register_morador_invalid_data(): void
    {
        $response = $this->postJson('/api/v1/auth/register-morador', []);

        $response->assertStatus(422);
    }

    public function test_register_morador_rejects_perfil_in_payload(): void
    {
        $registerResponse = $this->postJson('/api/v1/auth/register-condominio', $this->validCondominioData());
        $inviteLink = $registerResponse->json('result.invite_link');
        $token = last(explode('/', $inviteLink));

        $response = $this->postJson('/api/v1/auth/register-morador', [
            'nome' => 'Joao Morador',
            'email' => 'joao@morador.com',
            'senha' => 'Senha@123',
            'token' => $token,
            'bloco' => 'A',
            'unidade' => '201',
            'perfil' => 'S',
        ]);

        $response->assertStatus(422);
        $response->assertJson([
            'error' => true,
            'msg' => 'Não é permitido definir o perfil. O papel de morador é atribuído automaticamente.',
        ]);
    }

    public function test_invite_info_returns_condominio_object(): void
    {
        $registerResponse = $this->postJson('/api/v1/auth/register-condominio', $this->validCondominioData());

        $inviteLink = $registerResponse->json('result.invite_link');
        $token = last(explode('/', $inviteLink));

        $response = $this->getJson("/api/v1/auth/invite-info/{$token}");

        $response->assertStatus(200);
        $response->assertJsonStructure([
            'error',
            'result' => [
                'condominio' => ['id', 'nome', 'cep', 'numero', 'localidade', 'uf'],
                'email_sindico',
            ],
        ]);

        $result = $response->json('result');
        $this->assertArrayHasKey('condominio', $result);
        $this->assertArrayHasKey('id', $result['condominio']);
        $this->assertArrayHasKey('nome', $result['condominio']);
        $this->assertArrayHasKey('cep', $result['condominio']);
        $this->assertArrayHasKey('numero', $result['condominio']);
        $this->assertArrayHasKey('localidade', $result['condominio']);
        $this->assertArrayHasKey('uf', $result['condominio']);
        $this->assertEquals('Condominio Teste', $result['condominio']['nome']);
        $this->assertEquals('São Paulo', $result['condominio']['localidade']);
        $this->assertEquals('SP', $result['condominio']['uf']);
    }
}
