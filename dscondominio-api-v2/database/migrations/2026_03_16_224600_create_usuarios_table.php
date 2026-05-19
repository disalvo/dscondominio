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
        Schema::create('usuarios', function (Blueprint $table) {
            $table->integer('id', true);
            $table->string('nome', 50);
            $table->string('apelido', 50)->nullable();
            $table->string('email', 50);
            $table->string('email_adicional', 50)->nullable();
            $table->string('cpf_cnpj', 20);
            $table->string('senha', 80);
            $table->string('bloco', 10)->nullable();
            $table->string('unidade', 10)->nullable();
            $table->char('perfil', 1)->default('M');
            $table->integer('condominio_id')->nullable()->index('fk_usuarios_condominios');
            $table->boolean('email_boletos')->nullable()->default(true);
            $table->boolean('email_documentos')->nullable()->default(true);
            $table->boolean('email_reservas')->default(true);
            $table->boolean('importado')->nullable()->default(false)->comment('Flag que indica se o usuário foi importado via arquivo de lote, csv etc');
            $table->string('codigo_unico', 20)->nullable()->default('0');
            $table->longText('atualizacao_cadastral')->nullable()->comment('Dados vinclados a tela de atualização cadastral');
            $table->dateTime('created_at')->nullable();
            $table->dateTime('updated_at')->nullable();
            $table->string('api_token', 60)->nullable()->index('api_token');
            $table->dateTime('api_token_validade')->nullable();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('usuarios');
    }
};
