<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('boletos', function (Blueprint $table) {
            $table->integer('id', true);
            $table->integer('condominio_id')->index('fk_boletos_1');
            $table->string('unidade', 5);
            $table->string('bloco', 2)->nullable();
            $table->date('data_vencimento');
            $table->date('data_vencimento_prorrogado')->nullable();
            $table->date('data_envio');
            $table->date('data_disponivel')->nullable();
            $table->date('data_pagamento')->nullable();
            $table->decimal('valor', 10);
            $table->decimal('valor_prorrogado', 10)->nullable();
            $table->decimal('valor_multa_atraso', 10)->nullable();
            $table->decimal('valor_multa_correcao_monetaria', 10)->nullable();
            $table->decimal('valor_multa_juros', 10)->nullable();
            $table->date('referencia');
            $table->text('descricao')->nullable();
            $table->string('numero_recibo', 6)->index('boletos_numero_recibo_idx');
            $table->date('numero_documento')->nullable();
            $table->string('arquivo', 40)->unique('hash');
            $table->string('status', 10)->nullable();
            $table->string('linha_digitavel', 47)->nullable();
            $table->tinyInteger('email_enviado')->nullable();
            $table->tinyInteger('email_baixa_enviado')->nullable();
            $table->dateTime('created_at')->nullable();
            $table->dateTime('updated_at')->nullable();
            $table->dateTime('deleted_at')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('boletos');
    }
};
