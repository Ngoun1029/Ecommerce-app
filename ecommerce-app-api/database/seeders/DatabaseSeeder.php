<?php

namespace Database\Seeders;

use App\Models\Buyer;
use App\Models\Role;
use App\Models\Seller;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // create roles and keep their actual IDs
        $adminRole  = Role::firstOrCreate(['name' => 'admin'],  ['description' => 'Administrator role']);
        $sellerRole = Role::firstOrCreate(['name' => 'seller'], ['description' => 'Seller role']);
        $buyerRole  = Role::firstOrCreate(['name' => 'buyer'],  ['description' => 'Buyer role']);

        // now create users pointing to the correct IDs
        User::factory()->create([
            'role_id' => $adminRole->id,
            'email' => 'admin@example.com',
            'full_name' => 'Admin User',
        ]);

        User::factory()->create([
            'role_id' => $sellerRole->id,
            'email' => 'seller@example.com',
            'full_name' => 'Seller User',
        ]);

        User::factory()->create([
            'role_id' => $buyerRole->id,
            'email' => 'buyer@example.com',
            'full_name' => 'Buyer User',
        ]);

        Buyer::factory()->create();
        Seller::factory()->create();
    }
}
