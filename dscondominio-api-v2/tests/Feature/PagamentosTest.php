<?php

namespace Tests\Feature;

use App\Models\Condominio;
use App\Models\CondominioAssinatura;
use App\Models\Pagamento;
use App\Models\Plano;
use App\Models\Usuario;
use Carbon\Carbon;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class PagamentosTest extends TestCase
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

        Schema::create('pagamentos', function ($table) {
            $table->id();
            $table->unsignedBigInteger('condominio_assinatura_id');
            $table->string('gateway_payment_id', 100)->unique();
            $table->index('gateway_payment_id');
            $table->unsignedBigInteger('condominio_id');
            $table->string('gateway', 30)->default('asaas');
            $table->decimal('valor', 10, 2);
            $table->string('forma_pagamento', 20)->default('PIX');
            $table->string('status', 20);
            $table->date('vencimento');
            $table->dateTime('data_pagamento')->nullable();
            $table->string('description')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('assinatura_logs', function ($table) {
            $table->id();
            $table->unsignedBigInteger('condominio_assinatura_id');
            $table->string('acao', 100);
            $table->text('detalhes')->nullable();
            $table->string('origem', 20);
            $table->dateTime('created_at');
        });

        Config::set('services.asaas', [
            'base_url' => 'https://sandbox.asaas.com/api',
            'api_key' => 'test-api-key',
            'webhook_token' => 'test-webhook-token',
            'sandbox' => true,
            'dias_inadimplencia' => 7,
            'dias_suspensao' => 15,
        ]);

        Plano::create([
            'id' => 1,
            'nome' => 'Essencial',
            'slug' => 'essencial',
            'preco' => 49.90,
            'limite_unidades' => 50,
            'limite_armazenamento_mb' => 1024,
            'limite_reservas_mes' => 50,
            'recursos' => json_encode(['test' => true]),
            'ativo' => true,
        ]);

        Condominio::create([
            'id' => 1,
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

        CondominioAssinatura::create([
            'id' => 1,
            'condominio_id' => 1,
            'plano_id' => 1,
            'asaas_subscription_id' => 'sub_001',
            'asaas_customer_id' => 'cus_001',
            'status' => 'ativo',
            'proximo_vencimento' => Carbon::now()->addMonth()->format('Y-m-d'),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        Pagamento::create([
            'condominio_assinatura_id' => 1,
            'condominio_id' => 1,
            'gateway_payment_id' => 'pay_001',
            'gateway' => 'asaas',
            'valor' => 49.90,
            'forma_pagamento' => 'PIX',
            'status' => 'RECEIVED',
            'vencimento' => Carbon::now()->subMonth()->format('Y-m-d'),
            'data_pagamento' => Carbon::now()->subMonth()->addDays(2),
        ]);

        Pagamento::create([
            'condominio_assinatura_id' => 1,
            'condominio_id' => 1,
            'gateway_payment_id' => 'pay_002',
            'gateway' => 'asaas',
            'valor' => 49.90,
            'forma_pagamento' => 'PIX',
            'status' => 'RECEIVED',
            'vencimento' => Carbon::now()->format('Y-m-d'),
            'data_pagamento' => Carbon::now(),
        ]);

        Pagamento::create([
            'condominio_assinatura_id' => 1,
            'condominio_id' => 1,
            'gateway_payment_id' => 'pay_003',
            'gateway' => 'asaas',
            'valor' => 49.90,
            'forma_pagamento' => 'PIX',
            'status' => 'PENDING',
            'vencimento' => Carbon::now()->addMonth()->format('Y-m-d'),
            'data_pagamento' => null,
        ]);
    }

    protected function tearDown(): void
    {
        Schema::dropIfExists('pagamentos');
        Schema::dropIfExists('assinatura_logs');
        Schema::dropIfExists('condominio_assinaturas');
        DB::statement('DROP VIEW IF EXISTS v_condominio_usuario_logado');
        Schema::dropIfExists('usuarios');
        Schema::dropIfExists('condominios');
        Schema::dropIfExists('planos');
        parent::tearDown();
    }

    private function authAsSindico(): string
    {
        $usuario = Usuario::create([
            'id' => 1,
            'nome' => 'Sindico Teste',
            'email' => 'sindico@test.com',
            'cpf_cnpj' => '12345678901',
            'senha' => bcrypt('123456'),
            'perfil' => 'S',
            'condominio_id' => 1,
            'api_token' => 'token-sindico',
            'api_token_validade' => Carbon::now()->addDay(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return 'token-sindico';
    }

    private function authAsMorador(): string
    {
        Usuario::create([
            'id' => 2,
            'nome' => 'Morador Teste',
            'email' => 'morador@test.com',
            'cpf_cnpj' => '98765432101',
            'senha' => bcrypt('123456'),
            'perfil' => 'M',
            'condominio_id' => 1,
            'api_token' => 'token-morador',
            'api_token_validade' => Carbon::now()->addDay(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return 'token-morador';
    }

    public function test_200_get_retorna_lista_paginada(): void
    {
        $token = $this->authAsSindico();

        $response = $this->getJson('/api/v1/condominios/1/pagamentos?page=1&per_page=15', [
            'Authorization-Key' => $token,
        ]);

        $response->assertStatus(200);
        $response->assertJson([
            'error' => false,
        ]);

        $result = $response->json('result');
        $this->assertCount(3, $result['data']);
        $this->assertEquals(3, $result['total']);
        $this->assertEquals(1, $result['page']);
        $this->assertEquals(15, $result['per_page']);
        $this->assertEquals(99.80, $result['total_pago_periodo']);
    }

    public function test_403_para_morador_comum(): void
    {
        $token = $this->authAsMorador();

        $response = $this->getJson('/api/v1/condominios/1/pagamentos', [
            'Authorization-Key' => $token,
        ]);

        $response->assertStatus(403);
    }

    public function test_404_condominio_inexistente(): void
    {
        $token = $this->authAsSindico();

        $response = $this->getJson('/api/v1/condominios/999/pagamentos', [
            'Authorization-Key' => $token,
        ]);

        $response->assertStatus(404);
    }

    public function test_401_sem_auth(): void
    {
        $response = $this->getJson('/api/v1/condominios/1/pagamentos');

        $response->assertStatus(401);
    }

    public function test_filtro_por_status_retorna_apenas_pagamentos_com_esse_status(): void
    {
        $token = $this->authAsSindico();

        $response = $this->getJson('/api/v1/condominios/1/pagamentos?status=RECEIVED', [
            'Authorization-Key' => $token,
        ]);

        $response->assertStatus(200);
        $result = $response->json('result');
        $this->assertCount(2, $result['data']);
        foreach ($result['data'] as $pagamento) {
            $this->assertEquals('RECEIVED', $pagamento['status']);
        }
    }

    public function test_total_pago_periodo_soma_apenas_received(): void
    {
        $token = $this->authAsSindico();

        $response = $this->getJson('/api/v1/condominios/1/pagamentos', [
            'Authorization-Key' => $token,
        ]);

        $response->assertStatus(200);
        $result = $response->json('result');
        $this->assertEquals(99.80, $result['total_pago_periodo']);
        $this->assertNotNull($result['proximo_vencimento']);
    }
}
