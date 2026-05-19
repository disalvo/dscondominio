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
        Schema::create('ocorrencias_arquivos', function (Blueprint $table) {
            $table->integer('id', true);
            $table->integer('ocorrencia_id')->index('fk_o_a_ocorrencia_id');
            $table->integer('arquivo_id')->index('fk_o_a_arquivo_id');
            $table->dateTime('created_at')->nullable();
            $table->dateTime('updated_at')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('ocorrencias_arquivos');
    }
};
