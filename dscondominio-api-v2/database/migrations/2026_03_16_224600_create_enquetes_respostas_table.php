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
        Schema::create('enquetes_respostas', function (Blueprint $table) {
            $table->integer('id', true);
            $table->integer('enquete_opcao_id')->index('fk_enquetes_respostas_1');
            $table->integer('morador_id')->index('fk_enquetes_respostas_2');
            $table->string('ip', 50);
            $table->text('agent');
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('enquetes_respostas');
    }
};
