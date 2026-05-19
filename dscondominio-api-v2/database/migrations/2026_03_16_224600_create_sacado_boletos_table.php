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
        Schema::create('sacado_boletos', function (Blueprint $table) {
            $table->integer('id', true);
            $table->char('codigo_unico', 5);
            $table->string('sacado', 100);
            $table->string('endereco', 100);
            $table->string('cidade', 100);
            $table->char('uf', 2);
            $table->char('cep', 8);
            $table->char('bloco', 3);
            $table->char('unidade', 4);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sacado_boletos');
    }
};
