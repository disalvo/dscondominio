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
        Schema::create('mensagens', function (Blueprint $table) {
            $table->integer('id', true);
            $table->string('assunto', 50);
            $table->text('texto');
            $table->char('status', 1)->default('N');
            $table->integer('remetente_id')->index('fk__usuarios');
            $table->integer('destinatario_id')->index('fk__usuarios_2');
            $table->integer('parent_mensagem_id')->nullable()->index('fk_mensagens_mensagens');
            $table->dateTime('created')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('mensagens');
    }
};
