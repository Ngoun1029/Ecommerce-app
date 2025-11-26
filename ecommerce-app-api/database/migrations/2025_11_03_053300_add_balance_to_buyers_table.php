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
        if (!Schema::hasColumn('buyers', 'balance')) {
            Schema::table('buyers', function (Blueprint $table) {
                $table->decimal('balance', 10, 2)->default(0);
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('buyers', function (Blueprint $table) {
            if (Schema::hasColumn('buyers', 'balance')) {
                Schema::table('buyers', function (Blueprint $table) {
                    $table->dropColumn('balance');
                });
            }
        });
    }
};
