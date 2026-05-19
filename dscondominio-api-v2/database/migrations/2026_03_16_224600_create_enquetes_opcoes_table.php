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
        Schema::create('enquetes_opcoes', function (Blueprint $table) {
            $table->integer('id', true)->comment('	');
            $table->string('opcao', 60);
            $table->integer('enquete_id')->index('fk_enquetes_opcoes_1');
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('enquetes_opcoes');
    }
};
