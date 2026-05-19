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
        Schema::create('ocorrencias', function (Blueprint $table) {
            $table->integer('id', true);
            $table->string('titulo');
            $table->dateTime('data');
            $table->string('codigo', 50);
            $table->boolean('publica');
            $table->integer('condominio_id')->index('fk_condominio_id');
            $table->integer('usuario_id')->index('fk_usuario_id');
            $table->text('descricao');
            $table->string('status', 30);
            $table->string('tipo', 20)->nullable();
            $table->dateTime('created_at');
            $table->dateTime('updated_at')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('ocorrencias');
    }
};
