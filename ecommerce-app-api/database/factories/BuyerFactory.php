<?php

namespace Database\Factories;

use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Buyer>
 */
class BuyerFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {

        $buyerRoleId = Role::where('name', 'buyer')->value('id');


        return [
            'user_id' => User::where('role_id', $buyerRoleId)->inRandomOrder()->value('id'),
            'loyalty_points' => 0,
        ];
    }
}
