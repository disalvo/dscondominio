<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class WebhookEvent extends Model
{
    protected $table = 'webhook_events';

    public $timestamps = false;

    protected $fillable = [
        'asaas_webhook_id',
        'event_type',
        'subscription_id',
        'payment_id',
        'raw_payload',
        'processed_at',
        'status',
        'created_at',
    ];

    protected $casts = [
        'raw_payload' => 'array',
        'processed_at' => 'datetime',
    ];
}
