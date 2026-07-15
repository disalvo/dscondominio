<?php

namespace Tests\Feature;

use App\Models\Condominio;
use App\Models\CondominioAssinatura;
use App\Models\Plano;
use App\Models\WebhookEvent;
use Carbon\Carbon;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class WebhookAsaasTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Config::set('services.asaas.webhook_token', 'test-webhook-token');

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

        Schema::create('webhook_events', function ($table) {
            $table->id();
            $table->string('asaas_webhook_id', 100)->unique();
            $table->string('event_type', 100);
            $table->string('subscription_id', 100)->nullable();
            $table->string('payment_id', 100)->nullable();
            $table->text('raw_payload');
            $table->dateTime('processed_at')->nullable();
            $table->string('status', 20);
            $table->dateTime('created_at');
        });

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
        Schema::dropIfExists('webhook_events');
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

    public function test_webhook_com_token_valido_returns_200(): void
    {
        $response = $this->postJson('/api/v1/webhooks/asaas', [
            'event' => 'PAYMENT_RECEIVED',
            'payment' => ['id' => 'pay_001', 'value' => 49.90],
            'id' => 'wh_001',
        ], ['access_token' => 'test-webhook-token']);

        $response->assertStatus(200);
    }

    public function test_webhook_com_token_invalido_returns_401(): void
    {
        $response = $this->postJson('/api/v1/webhooks/asaas', [
            'event' => 'PAYMENT_RECEIVED',
        ], ['access_token' => 'wrong-token']);

        $response->assertStatus(401);
    }

    public function test_webhook_duplicado_ignorado(): void
    {
        $this->seedPlanos();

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

        $assinatura = CondominioAssinatura::create([
            'condominio_id' => 1,
            'plano_id' => 2,
            'asaas_subscription_id' => 'sub_001',
            'asaas_customer_id' => 'cus_001',
            'status' => 'inadimplente',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        WebhookEvent::create([
            'asaas_webhook_id' => 'wh_001',
            'event_type' => 'PAYMENT_RECEIVED',
            'subscription_id' => 'sub_001',
            'payment_id' => 'pay_001',
            'raw_payload' => json_encode(['event' => 'PAYMENT_RECEIVED']),
            'processed_at' => Carbon::now(),
            'status' => 'success',
            'created_at' => Carbon::now(),
        ]);

        $response = $this->postJson('/api/v1/webhooks/asaas', [
            'event' => 'PAYMENT_RECEIVED',
            'payment' => ['id' => 'pay_001', 'subscription' => 'sub_001', 'value' => 49.90],
            'id' => 'wh_001',
        ], ['access_token' => 'test-webhook-token']);

        $response->assertStatus(200);

        $this->assertDatabaseHas('condominio_assinaturas', [
            'id' => $assinatura->id,
            'status' => 'inadimplente',
        ]);
    }

    public function test_payment_received_valor_completo_ativa_plano(): void
    {
        $this->seedPlanos();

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

        $assinatura = CondominioAssinatura::create([
            'condominio_id' => 1,
            'plano_id' => 2,
            'asaas_subscription_id' => 'sub_001',
            'asaas_customer_id' => 'cus_001',
            'status' => 'inadimplente',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $response = $this->postJson('/api/v1/webhooks/asaas', [
            'event' => 'PAYMENT_RECEIVED',
            'payment' => [
                'id' => 'pay_001',
                'subscription' => 'sub_001',
                'value' => 49.90,
            ],
            'id' => 'wh_002',
        ], ['access_token' => 'test-webhook-token']);

        $response->assertStatus(200);

        $this->assertDatabaseHas('condominio_assinaturas', [
            'id' => $assinatura->id,
            'status' => 'ativo',
        ]);
    }

    public function test_payment_received_valor_parcial_mantem_inadimplente(): void
    {
        $this->seedPlanos();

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

        $assinatura = CondominioAssinatura::create([
            'condominio_id' => 1,
            'plano_id' => 2,
            'asaas_subscription_id' => 'sub_001',
            'asaas_customer_id' => 'cus_001',
            'status' => 'inadimplente',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $response = $this->postJson('/api/v1/webhooks/asaas', [
            'event' => 'PAYMENT_RECEIVED',
            'payment' => [
                'id' => 'pay_001',
                'subscription' => 'sub_001',
                'value' => 20.00,
            ],
            'id' => 'wh_003',
        ], ['access_token' => 'test-webhook-token']);

        $response->assertStatus(200);

        $this->assertDatabaseHas('condominio_assinaturas', [
            'id' => $assinatura->id,
            'status' => 'inadimplente',
        ]);
    }
}
