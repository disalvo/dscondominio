<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('webhook_events', function (Blueprint $table) {
            $table->id();
            $table->string('asaas_webhook_id', 100)->unique();
            $table->string('event_type', 100);
            $table->string('subscription_id', 100)->nullable();
            $table->string('payment_id', 100)->nullable();
            $table->json('raw_payload');
            $table->dateTime('processed_at')->nullable();
            $table->enum('status', ['success', 'fail']);
            $table->dateTime('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('webhook_events');
    }
};
