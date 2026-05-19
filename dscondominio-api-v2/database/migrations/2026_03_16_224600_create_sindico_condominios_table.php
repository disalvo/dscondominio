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
        Schema::create('sindico_condominios', function (Blueprint $table) {
            $table->integer('id', true);
            $table->integer('usuario_id')->index('fk_usuarios');
            $table->integer('condominio_id')->index('fk_condominios');
            $table->boolean('padrao')->default(false);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sindico_condominios');
    }
};
