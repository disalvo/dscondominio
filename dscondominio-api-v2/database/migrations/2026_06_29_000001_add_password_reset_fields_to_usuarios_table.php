<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('usuarios', function (Blueprint $table) {
            $table->string('password_reset_token', 100)->nullable()->after('api_token_validade');
            $table->dateTime('password_reset_expires_at')->nullable()->after('password_reset_token');
            $table->dateTime('password_reset_requested_at')->nullable()->after('password_reset_expires_at');
            $table->boolean('login_blocked')->default(false)->after('password_reset_requested_at');
        });
    }

    public function down(): void
    {
        Schema::table('usuarios', function (Blueprint $table) {
            $table->dropColumn([
                'password_reset_token',
                'password_reset_expires_at',
                'password_reset_requested_at',
                'login_blocked',
            ]);
        });
    }
};
