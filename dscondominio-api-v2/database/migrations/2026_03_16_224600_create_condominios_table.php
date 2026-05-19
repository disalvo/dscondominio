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
        Schema::create('condominios', function (Blueprint $table) {
            $table->integer('id', true);
            $table->string('nome');
            $table->string('cnpj', 14)->nullable();
            $table->string('imagem')->nullable();
            $table->string('endereco');
            $table->string('numero', 10)->nullable();
            $table->string('bairro', 45)->nullable();
            $table->char('uf', 2);
            $table->string('cidade', 100);
            $table->char('cep', 8);
            $table->integer('codigo_banco')->nullable();
            $table->integer('carteira')->nullable();
            $table->integer('agencia')->nullable();
            $table->integer('agencia_dv')->nullable();
            $table->integer('conta_corrente')->nullable();
            $table->integer('conta_corrente_dv')->nullable();
            $table->decimal('multa_atraso', 10)->nullable();
            $table->decimal('juros_mes', 10)->nullable();
            $table->string('codigo_erp', 4)->nullable();
            $table->boolean('gerar_boletos')->nullable();
            $table->text('config')->nullable();
            $table->integer('empresa_id')->nullable()->index('condominios_empresa_id_fk');
            $table->dateTime('created_at');
            $table->dateTime('updated_at');
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('condominios');
    }
};
