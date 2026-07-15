<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('condominio_assinaturas', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('condominio_id');
            $table->unsignedBigInteger('plano_id');
            $table->string('asaas_subscription_id', 100)->unique();
            $table->string('asaas_customer_id', 100)->index();
            $table->enum('status', ['ativo', 'inadimplente', 'suspenso', 'cancelado', 'trial']);
            $table->date('proximo_vencimento')->nullable();
            $table->date('trial_ends_at')->nullable();
            $table->dateTime('last_webhook_at')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('condominio_assinaturas');
    }
};
