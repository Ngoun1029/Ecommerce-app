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
        Schema::create('order', function (Blueprint $table) {
            $table->id();
            $table->foreignId('buyer_id')->constrained('buyers');
            $table->enum('status', ['pending', 'processing', 'shipped','delivered','canceled'])->default('pending');
            $table->decimal('total_amount', 10,2);
            $table->foreignId('shipping_address_id')->constrained('addresses');
            $table->enum('payment_status',['unpaid', 'paid','refunded','failed'])->default('unpaid');
            $table->enum('payment_method', ['card', 'cod', 'paypal','bank_transfer']);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('order');
    }
};
