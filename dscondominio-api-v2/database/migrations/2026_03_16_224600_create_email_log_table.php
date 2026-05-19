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
        Schema::create('email_log', function (Blueprint $table) {
            $table->increments('id');
            $table->string('msgid', 191);
            $table->string('de', 100);
            $table->string('para', 100);
            $table->string('assunto');
            $table->string('status', 30);
            $table->string('canal', 30)->nullable();
            $table->string('origem', 10);
            $table->string('anexo')->nullable();
            $table->dateTime('data_envio')->nullable();
            $table->dateTime('data_aberto')->nullable();
            $table->dateTime('data_clicado')->nullable();
            $table->dateTime('data_ultimo_status')->nullable();
            $table->text('observacao')->nullable();
            $table->longText('html')->nullable();
            $table->string('provider', 30)->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('email_log');
    }
};
