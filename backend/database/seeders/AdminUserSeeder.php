<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::query()
            ->where('email', 'admin@cleancarclub.local')
            ->orWhere('username', 'gicu_CCC')
            ->first();

        if (! $user) {
            $user = new User();
        }

        $user->fill([
            'name' => 'gicu_CCC',
            'username' => 'gicu_CCC',
            'email' => 'gicu_ccc@cleancarclub.local',
            'password' => Hash::make('gicu_CCC_colant_bun'),
            'is_admin' => true,
        ]);

        $user->email_verified_at = now();
        $user->save();
    }
}
