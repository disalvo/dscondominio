<?php

namespace Tests\Feature;

use App\Models\Usuario;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class PushSubscriptionTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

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

        Schema::create('push_subscriptions', function ($table) {
            $table->id();
            $table->unsignedBigInteger('usuario_id');
            $table->text('endpoint');
            $table->string('keys_p256dh', 200)->nullable();
            $table->string('keys_auth', 100)->nullable();
            $table->timestamps();
            $table->index('usuario_id');
        });

        Usuario::create([
            'id' => 1,
            'nome' => 'Usuario Teste',
            'email' => 'user@test.com',
            'cpf_cnpj' => '12345678901',
            'senha' => bcrypt('123456'),
            'perfil' => 'S',
            'api_token' => 'token-user',
            'api_token_validade' => Carbon::now()->addDay(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    protected function tearDown(): void
    {
        Schema::dropIfExists('push_subscriptions');
        Schema::dropIfExists('usuarios');
        parent::tearDown();
    }

    public function test_200_post_salva_subscription(): void
    {
        $response = $this->postJson('/api/v1/push/subscribe', [
            'endpoint' => 'https://fcm.googleapis.com/fcm/send/test-endpoint',
            'keys' => [
                'p256dh' => 'test-p256dh-key',
                'auth' => 'test-auth-key',
            ],
        ], ['Authorization-Key' => 'token-user']);

        $response->assertStatus(200);
        $response->assertJson(['error' => false]);

        $this->assertDatabaseHas('push_subscriptions', [
            'usuario_id' => 1,
            'endpoint' => 'https://fcm.googleapis.com/fcm/send/test-endpoint',
            'keys_p256dh' => 'test-p256dh-key',
            'keys_auth' => 'test-auth-key',
        ]);
    }

    public function test_401_sem_auth(): void
    {
        $response = $this->postJson('/api/v1/push/subscribe', [
            'endpoint' => 'https://fcm.googleapis.com/fcm/send/test-endpoint',
            'keys' => [
                'p256dh' => 'test-p256dh-key',
                'auth' => 'test-auth-key',
            ],
        ]);

        $response->assertStatus(401);
    }

    public function test_422_payload_invalido(): void
    {
        $response = $this->postJson('/api/v1/push/subscribe', [
            'keys' => [
                'p256dh' => 'test-p256dh-key',
                'auth' => 'test-auth-key',
            ],
        ], ['Authorization-Key' => 'token-user']);

        $response->assertStatus(422);
    }
}
