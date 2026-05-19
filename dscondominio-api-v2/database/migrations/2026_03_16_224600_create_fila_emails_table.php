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
        Schema::create('fila_emails', function (Blueprint $table) {
            $table->integer('id', true);
            $table->string('de', 50);
            $table->string('para', 50);
            $table->string('assunto');
            $table->longText('html');
            $table->text('anexo')->nullable();
            $table->string('tag', 20)->nullable();
            $table->string('responder', 50)->nullable();
            $table->tinyInteger('enviado');
            $table->integer('object_id')->nullable();
            $table->dateTime('created_at')->nullable();
            $table->dateTime('updated_at')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('fila_emails');
    }
};
