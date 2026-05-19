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
        Schema::create('despesas', function (Blueprint $table) {
            $table->integer('id', true);
            $table->integer('condominio_id')->index('despesas_diversas_condominios_fk');
            $table->integer('categoria_id')->index('despesas_diversas_categorias_fk');
            $table->integer('usuario_id')->nullable()->index('despesas_diversas_usuario__id_fk');
            $table->date('data');
            $table->string('descricao', 100);
            $table->integer('qtde');
            $table->decimal('total', 10);
            $table->integer('despesa_parent_id')->nullable();
            $table->timestamp('created_at')->useCurrentOnUpdate()->useCurrent();
            $table->timestamp('updated_at')->nullable();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('despesas');
    }
};
