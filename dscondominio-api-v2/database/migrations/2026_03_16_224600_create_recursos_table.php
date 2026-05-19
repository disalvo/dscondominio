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
        Schema::create('recursos', function (Blueprint $table) {
            $table->integer('id', true);
            $table->string('nome', 50);
            $table->decimal('valor', 10)->nullable();
            $table->boolean('status')->default(true);
            $table->integer('condominio_id')->index('fk_recursos_1');
            $table->integer('termo_compromisso_id')->nullable()->index('recursos_fk');
            $table->string('agendamento', 10)->nullable();
            $table->text('config')->nullable();
            $table->dateTime('created_at')->nullable();
            $table->dateTime('updated_at')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('recursos');
    }
};
