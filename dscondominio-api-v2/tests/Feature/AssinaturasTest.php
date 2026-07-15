<?php

namespace Tests\Feature;

use App\Models\Condominio;
use App\Models\CondominioAssinatura;
use App\Models\Plano;
use App\Models\Usuario;
use Carbon\Carbon;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class AssinaturasTest extends TestCase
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

        Schema::create('condominios', function ($table) {
            $table->integer('id', true);
            $table->string('nome');
            $table->string('cnpj', 14)->nullable();
            $table->string('endereco');
            $table->string('numero', 10)->nullable();
            $table->string('bairro', 45)->nullable();
            $table->char('uf', 2);
            $table->string('cidade', 100);
            $table->char('cep', 8);
            $table->text('config')->nullable();
            $table->integer('empresa_id')->nullable();
            $table->unsignedBigInteger('plano_id')->nullable();
            $table->dateTime('created_at');
            $table->dateTime('updated_at');
            $table->softDeletes();
        });

        Schema::create('usuarios', function ($table) {
            $table->integer('id', true);
            $table->string('nome', 50);
            $table->string('email', 50);
            $table->string('cpf_cnpj', 20);
            $table->string('senha', 80);
            $table->char('perfil', 1)->default('M');
            $table->integer('condominio_id')->nullable();
            $table->integer('empresa_id')->nullable();
            $table->string('api_token', 60)->nullable();
            $table->dateTime('api_token_validade')->nullable();
            $table->dateTime('created_at')->nullable();
            $table->dateTime('updated_at')->nullable();
            $table->softDeletes();
        });

        DB::statement('CREATE VIEW v_condominio_usuario_logado AS SELECT condominio_id, empresa_id, api_token FROM usuarios WHERE api_token IS NOT NULL');

        Schema::create('condominio_assinaturas', function ($table) {
            $table->id();
            $table->unsignedBigInteger('condominio_id');
            $table->unsignedBigInteger('plano_id');
            $table->string('asaas_subscription_id', 100)->unique();
            $table->string('asaas_customer_id', 100)->index();
            $table->string('status', 20);
            $table->date('proximo_vencimento')->nullable();
            $table->date('trial_ends_at')->nullable();
            $table->dateTime('last_webhook_at')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        Config::set('services.asaas', [
            'base_url' => 'https://sandbox.asaas.com/api',
            'api_key' => 'test-api-key',
            'webhook_token' => 'test-webhook-token',
            'sandbox' => true,
            'dias_inadimplencia' => 7,
            'dias_suspensao' => 15,
        ]);

        Schema::create('assinatura_logs', function ($table) {
            $table->id();
            $table->unsignedBigInteger('condominio_assinatura_id');
            $table->string('acao', 100);
            $table->text('detalhes')->nullable();
            $table->string('origem', 20);
            $table->dateTime('created_at');
        });
    }

    protected function tearDown(): void
    {
        Schema::dropIfExists('assinatura_logs');
        Schema::dropIfExists('condominio_assinaturas');
        DB::statement('DROP VIEW IF EXISTS v_condominio_usuario_logado');
        Schema::dropIfExists('usuarios');
        Schema::dropIfExists('condominios');
        Schema::dropIfExists('planos');
        parent::tearDown();
    }

    private function seedPlanos(): void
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
            'nome' => 'Essencial',
            'slug' => 'essencial',
            'preco' => 49.90,
            'limite_unidades' => 50,
            'limite_armazenamento_mb' => 1024,
            'limite_reservas_mes' => 50,
            'recursos' => json_encode(['bloqueio_periodo' => true]),
            'ativo' => true,
        ]);
    }

    private function createCondominio(): Condominio
    {
        return Condominio::create([
            'nome' => 'Condominio Teste',
            'cnpj' => '12345678901234',
            'endereco' => 'Rua A',
            'numero' => '100',
            'bairro' => 'Centro',
            'uf' => 'SP',
            'cidade' => 'Sao Paulo',
            'cep' => '01234567',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    private function createUsuario(Condominio $condominio): Usuario
    {
        return Usuario::create([
            'nome' => 'Test User',
            'email' => 'test@teste.com',
            'senha' => Hash::make('Senha@123'),
            'cpf_cnpj' => '12345678901',
            'perfil' => 'A',
            'condominio_id' => $condominio->id,
            'empresa_id' => 1,
            'api_token' => 'valid-token-123',
            'api_token_validade' => now()->addDay(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function test_contratar_com_plano_valido_returns_200(): void
    {
        $this->seedPlanos();
        $condominio = $this->createCondominio();
        $this->createUsuario($condominio);

        Http::fake([
            '*/customers*' => Http::response(['data' => [['id' => 'cus_0001']]]),
            '*/subscriptions' => Http::response(['id' => 'sub_0001']),
            '*/subscriptions/sub_0001/payments' => Http::response(['data' => [['id' => 'pay_0001']]]),
            '*/payments/pay_0001/pixQrCode' => Http::response([
                'encodedImage' => 'base64...',
                'payload' => 'pix-copia-cola',
            ]),
        ]);

        $response = $this->postJson('/api/v1/assinaturas/contratar', [
            'plano_id' => 2,
        ], ['Authorization-Key' => 'valid-token-123']);

        $response->assertStatus(200);
        $response->assertJson(['error' => false]);
        $response->assertJsonStructure([
            'error',
            'result' => [
                'assinatura',
                'plano',
                'pix',
            ],
        ]);
        $this->assertDatabaseHas('condominio_assinaturas', [
            'condominio_id' => $condominio->id,
            'plano_id' => 2,
            'asaas_subscription_id' => 'sub_0001',
        ]);
    }

    public function test_contratar_mesmo_plano_returns_422(): void
    {
        $this->seedPlanos();
        $condominio = $this->createCondominio();
        $this->createUsuario($condominio);

        CondominioAssinatura::create([
            'condominio_id' => $condominio->id,
            'plano_id' => 2,
            'asaas_subscription_id' => 'sub_0001',
            'asaas_customer_id' => 'cus_0001',
            'status' => 'ativo',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $response = $this->postJson('/api/v1/assinaturas/contratar', [
            'plano_id' => 2,
        ], ['Authorization-Key' => 'valid-token-123']);

        $response->assertStatus(422);
        $response->assertJson([
            'error' => true,
            'msg' => 'Você já está neste plano.',
        ]);
    }

    public function test_cancelar_com_assinatura_ativa_returns_200(): void
    {
        $this->seedPlanos();
        $condominio = $this->createCondominio();
        $this->createUsuario($condominio);

        $assinatura = CondominioAssinatura::create([
            'condominio_id' => $condominio->id,
            'plano_id' => 2,
            'asaas_subscription_id' => 'sub_0001',
            'asaas_customer_id' => 'cus_0001',
            'status' => 'ativo',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        Http::fake([
            '*/subscriptions/sub_0001' => Http::response([], 200),
        ]);

        $response = $this->postJson('/api/v1/assinaturas/cancelar', [], [
            'Authorization-Key' => 'valid-token-123',
        ]);

        $response->assertStatus(200);
        $response->assertJson([
            'error' => false,
            'msg' => 'Assinatura cancelada com sucesso.',
        ]);

        $this->assertDatabaseHas('condominio_assinaturas', [
            'id' => $assinatura->id,
            'status' => 'cancelado',
        ]);
    }

    public function test_status_retorna_limites(): void
    {
        $this->seedPlanos();
        $condominio = $this->createCondominio();

        CondominioAssinatura::create([
            'condominio_id' => $condominio->id,
            'plano_id' => 2,
            'asaas_subscription_id' => 'sub_0001',
            'asaas_customer_id' => 'cus_0001',
            'status' => 'ativo',
            'proximo_vencimento' => Carbon::now()->addMonth(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $response = $this->getJson("/api/v1/condominios/{$condominio->id}/assinatura");

        $response->assertStatus(200);
        $response->assertJson(['error' => false]);
        $response->assertJsonStructure([
            'error',
            'result' => [
                'plano',
                'limites' => ['unidades', 'documentos', 'reservas'],
                'proximo_vencimento',
                'status',
            ],
        ]);
        $response->assertJsonFragment(['status' => 'ativo']);
    }

    public function test_sem_auth_returns_401(): void
    {
        $response = $this->postJson('/api/v1/assinaturas/contratar', [
            'plano_id' => 1,
        ]);

        $response->assertStatus(401);
    }
}
