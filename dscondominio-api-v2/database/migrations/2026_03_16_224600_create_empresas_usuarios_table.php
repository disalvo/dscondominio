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
        Schema::create('empresas_usuarios', function (Blueprint $table) {
            $table->integer('id', true);
            $table->integer('empresa_id')->index('empresas_usuarios_empresa_id_fk');
            $table->integer('usuario_id')->index('empresas_usuarios_usuario_id_fk');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('empresas_usuarios');
    }
};
