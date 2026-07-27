<?php

namespace Tests\Feature;

use App\Models\AssinaturaLog;
use App\Models\Condominio;
use App\Models\CondominioAssinatura;
use App\Models\Plano;
use App\Models\Usuario;
use App\Services\PushNotificationService;
use Carbon\Carbon;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class NotificarVencimentoTest extends TestCase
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
            $table->boolean('email_reservas')->default(false);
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
            'dias_antes_vencimento' => 5,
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

    public function test_cron_envia_notificacao_para_assinatura_que_vence_em_5_dias(): void
    {
        $mock = $this->mock(PushNotificationService::class, function ($mock) {
            $mock->shouldReceive('notificarVencimento')
                ->once()
                ->andReturn(true);
        });

        CondominioAssinatura::create([
            'condominio_id' => 1,
            'plano_id' => 1,
            'asaas_subscription_id' => 'sub_001',
            'asaas_customer_id' => 'cus_001',
            'status' => 'ativo',
            'proximo_vencimento' => Carbon::today()->addDays(5)->format('Y-m-d'),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        Usuario::create([
            'id' => 1,
            'nome' => 'Sindico Teste',
            'email' => 'sindico@test.com',
            'cpf_cnpj' => '12345678901',
            'senha' => bcrypt('123456'),
            'perfil' => 'S',
            'condominio_id' => 1,
            'email_reservas' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->artisan('assinaturas:notificar-vencimento')
            ->assertSuccessful();

        $this->assertDatabaseHas('assinatura_logs', [
            'condominio_assinatura_id' => 1,
            'acao' => 'notificacao_vencimento_enviada',
            'origem' => 'cron',
        ]);
    }

    public function test_nao_envia_se_email_reservas_false(): void
    {
        $mock = $this->mock(PushNotificationService::class, function ($mock) {
            $mock->shouldReceive('notificarVencimento')
                ->times(0);
        });

        CondominioAssinatura::create([
            'condominio_id' => 1,
            'plano_id' => 1,
            'asaas_subscription_id' => 'sub_002',
            'asaas_customer_id' => 'cus_002',
            'status' => 'ativo',
            'proximo_vencimento' => Carbon::today()->addDays(5)->format('Y-m-d'),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        Usuario::create([
            'id' => 1,
            'nome' => 'Sindico Teste',
            'email' => 'sindico@test.com',
            'cpf_cnpj' => '12345678901',
            'senha' => bcrypt('123456'),
            'perfil' => 'S',
            'condominio_id' => 1,
            'email_reservas' => false,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->artisan('assinaturas:notificar-vencimento')
            ->assertSuccessful();
    }

    public function test_nao_envia_duplicata(): void
    {
        $mock = $this->mock(PushNotificationService::class, function ($mock) {
            $mock->shouldReceive('notificarVencimento')
                ->times(0);
        });

        CondominioAssinatura::create([
            'condominio_id' => 1,
            'plano_id' => 1,
            'asaas_subscription_id' => 'sub_003',
            'asaas_customer_id' => 'cus_003',
            'status' => 'ativo',
            'proximo_vencimento' => Carbon::today()->addDays(5)->format('Y-m-d'),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        AssinaturaLog::create([
            'condominio_assinatura_id' => 1,
            'acao' => 'notificacao_vencimento_enviada',
            'detalhes' => json_encode(['test' => true]),
            'origem' => 'cron',
            'created_at' => Carbon::today(),
        ]);

        Usuario::create([
            'id' => 1,
            'nome' => 'Sindico Teste',
            'email' => 'sindico@test.com',
            'cpf_cnpj' => '12345678901',
            'senha' => bcrypt('123456'),
            'perfil' => 'S',
            'condominio_id' => 1,
            'email_reservas' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->artisan('assinaturas:notificar-vencimento')
            ->assertSuccessful();
    }

    public function test_nao_envia_para_assinatura_cancelada(): void
    {
        $mock = $this->mock(PushNotificationService::class, function ($mock) {
            $mock->shouldReceive('notificarVencimento')
                ->times(0);
        });

        CondominioAssinatura::create([
            'condominio_id' => 1,
            'plano_id' => 1,
            'asaas_subscription_id' => 'sub_004',
            'asaas_customer_id' => 'cus_004',
            'status' => 'cancelado',
            'proximo_vencimento' => Carbon::today()->addDays(5)->format('Y-m-d'),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        Usuario::create([
            'id' => 1,
            'nome' => 'Sindico Teste',
            'email' => 'sindico@test.com',
            'cpf_cnpj' => '12345678901',
            'senha' => bcrypt('123456'),
            'perfil' => 'S',
            'condominio_id' => 1,
            'email_reservas' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->artisan('assinaturas:notificar-vencimento')
            ->assertSuccessful();
    }
}
