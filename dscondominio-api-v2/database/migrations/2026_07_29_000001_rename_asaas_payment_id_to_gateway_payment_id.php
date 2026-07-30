<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pagamentos', function (Blueprint $table) {
            $table->renameColumn('asaas_payment_id', 'gateway_payment_id');
        });

        Schema::table('pagamentos', function (Blueprint $table) {
            $table->string('gateway', 30)->default('asaas')->after('condominio_id');
        });
    }

    public function down(): void
    {
        Schema::table('pagamentos', function (Blueprint $table) {
            $table->dropColumn('gateway');
        });

        Schema::table('pagamentos', function (Blueprint $table) {
            $table->renameColumn('gateway_payment_id', 'asaas_payment_id');
        });
    }
};
