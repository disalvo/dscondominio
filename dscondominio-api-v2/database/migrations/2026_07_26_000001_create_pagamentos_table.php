<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pagamentos', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('condominio_assinatura_id');
            $table->string('asaas_payment_id', 100)->unique();
            $table->index('asaas_payment_id');
            $table->unsignedBigInteger('condominio_id');
            $table->decimal('valor', 10, 2);
            $table->string('forma_pagamento', 20)->default('PIX');
            $table->string('status', 20);
            $table->date('vencimento');
            $table->dateTime('data_pagamento')->nullable();
            $table->string('description')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pagamentos');
    }
};
