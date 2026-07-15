<?php

namespace Tests\Feature;

use App\Models\Condominio;
use App\Models\CondominioAssinatura;
use App\Models\Plano;
use App\Services\AsaasService;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class AsaasServiceTest extends TestCase
{
    private AsaasService $service;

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

        $this->service = new AsaasService();
    }

    protected function tearDown(): void
    {
        Schema::dropIfExists('assinatura_logs');
        Schema::dropIfExists('condominio_assinaturas');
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

    public function test_criar_cliente_ja_existente_reutiliza(): void
    {
        Http::fake([
            '*/customers*' => Http::response(['data' => [['id' => 'cus_existing']]]),
        ]);

        $customerId = $this->service->criarCliente('Teste', '12345678901', 'test@test.com');

        $this->assertEquals('cus_existing', $customerId);
    }

    public function test_criar_cliente_novo_cria(): void
    {
        Http::fake([
            '*/customers*' => Http::sequence()
                ->push(['data' => []], 200)
                ->push(['id' => 'cus_new'], 200),
        ]);

        $customerId = $this->service->criarCliente('Teste', '12345678901', 'test@test.com');

        $this->assertEquals('cus_new', $customerId);
    }

    public function test_criar_assinatura_idempotente(): void
    {
        $this->seedPlanos();
        $condominio = $this->createCondominio();

        CondominioAssinatura::create([
            'condominio_id' => $condominio->id,
            'plano_id' => 2,
            'asaas_subscription_id' => 'sub_existing',
            'asaas_customer_id' => 'cus_001',
            'status' => 'ativo',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        Http::fake();

        $result = $this->service->criarAssinatura($condominio->id, 2);

        $this->assertEquals('sub_existing', $result['assinatura']->asaas_subscription_id);
    }

    public function test_cancelar_assinatura_chama_delete(): void
    {
        $this->seedPlanos();
        $condominio = $this->createCondominio();

        $assinatura = CondominioAssinatura::create([
            'condominio_id' => $condominio->id,
            'plano_id' => 2,
            'asaas_subscription_id' => 'sub_001',
            'asaas_customer_id' => 'cus_001',
            'status' => 'ativo',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        Http::fake([
            '*/subscriptions/sub_001' => Http::response([], 200),
        ]);

        $this->service->cancelarAssinatura('sub_001');

        $this->assertDatabaseHas('condominio_assinaturas', [
            'id' => $assinatura->id,
            'status' => 'cancelado',
        ]);
    }
}
