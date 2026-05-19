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
        Schema::create('classificados', function (Blueprint $table) {
            $table->increments('id');
            $table->integer('logo_id')->index('classificados_logo_id_foreign');
            $table->string('titulo', 100);
            $table->text('descricao');
            $table->decimal('preco', 10)->nullable();
            $table->string('telefone', 11);
            $table->string('instagram', 100)->nullable();
            $table->string('facebook', 100)->nullable();
            $table->string('site', 100)->nullable();
            $table->string('email', 100)->nullable();
            $table->string('status', 10);
            $table->integer('categoria_id')->index('classificados_categoria_id_foreign');
            $table->integer('condominio_id')->index('classificados_condominio_id_foreign');
            $table->integer('morador_id')->nullable()->index('morador_fk');
            $table->softDeletes();
            $table->timestamps();
            $table->tinyInteger('telefone_whatsapp')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('classificados');
    }
};
