<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('assinatura_logs', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('condominio_assinatura_id');
            $table->string('acao', 100);
            $table->json('detalhes')->nullable();
            $table->string('origem', 20);
            $table->dateTime('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('assinatura_logs');
    }
};
