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
        Schema::create('parametros', function (Blueprint $table) {
            $table->integer('id', true);
            $table->string('nome', 50);
            $table->text('descricao');
            $table->integer('valor_inteiro')->nullable();
            $table->decimal('valor_decimal', 10)->nullable();
            $table->string('valor_string', 100)->nullable();
            $table->text('valor_texto')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('parametros');
    }
};
