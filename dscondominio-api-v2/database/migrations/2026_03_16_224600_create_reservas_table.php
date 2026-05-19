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
        Schema::create('reservas', function (Blueprint $table) {
            $table->comment('	');
            $table->integer('id', true);
            $table->integer('recurso_id')->index('fk_reservas_1');
            $table->integer('solicitante_id')->nullable()->index('fk_reservas_usuarios');
            $table->date('data');
            $table->time('horario')->nullable();
            $table->date('data_confirmacao')->nullable();
            $table->integer('responsavel_confirmacao')->nullable();
            $table->date('data_cancelamento')->nullable();
            $table->text('obs_cancelamento')->nullable();
            $table->integer('responsavel_cancelamento')->nullable();
            $table->char('status', 2);
            $table->integer('unidade_id')->nullable()->index('fk_reservas_1_idx');
            $table->dateTime('created_at')->nullable();
            $table->dateTime('updated_at')->nullable();
            $table->integer('vistoria_responsavel')->nullable();
            $table->string('vistoria_status', 20)->nullable();
            $table->text('vistoria_observacao')->nullable();
            $table->dateTime('vistoria_data')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('reservas');
    }
};
