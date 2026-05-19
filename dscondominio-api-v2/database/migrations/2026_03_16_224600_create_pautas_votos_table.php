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
        Schema::create('pautas_votos', function (Blueprint $table) {
            $table->integer('id', true);
            $table->integer('pauta_id')->index('fk_pautas_votos_pautas');
            $table->integer('usuario_id')->index('fk_pautas_votos_usuarios');
            $table->char('voto', 1);
            $table->dateTime('created')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pautas_votos');
    }
};
