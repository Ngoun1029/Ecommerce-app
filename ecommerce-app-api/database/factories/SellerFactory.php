<?php

namespace Database\Factories;

use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Seller>
 */
class SellerFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $sellerRoleId = Role::where('name', 'seller')->value('id');

        return [
            // pick one random user with that role_id
            'user_id' => User::where('role_id', $sellerRoleId)
                ->inRandomOrder()
                ->value('id'),
            'rating' => 0,
            'status' => 1,
            'balance' => 0,
        ];
    }
}
