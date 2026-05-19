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
        Schema::create('documentos', function (Blueprint $table) {
            $table->integer('id', true);
            $table->string('titulo', 100);
            $table->tinyInteger('email_enviado')->nullable();
            $table->integer('tipo_id')->nullable()->index('fk_documentos_tipos_documentos');
            $table->integer('condominio_id')->index('fk_documentos_condominios');
            $table->integer('arquivo_id');
            $table->string('imagem_email')->nullable();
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
        Schema::dropIfExists('documentos');
    }
};
