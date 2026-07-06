<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('condominio_invites', function (Blueprint $table) {
            $table->id();
            $table->integer('condominio_id');
            $table->string('token', 64)->unique();
            $table->string('email_sindico');
            $table->dateTime('expires_at');
            $table->boolean('used')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('condominio_invites');
    }
};
