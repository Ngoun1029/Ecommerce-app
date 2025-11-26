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
        Schema::create('order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained('order');
            $table->foreignId('product_id')->constrained('products');
            $table->foreignId('seller_id')->constrained('sellers');
            $table->unsignedInteger('quantity');
            $table->decimal('price', 10, 2);
            $table->decimal('sub_total', 10, 2);
            $table->json('attributes')->nullable()->comment('{"colors":["Red","Black"],"sizes":["S","M","L"]}');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('order_items');
    }
};
