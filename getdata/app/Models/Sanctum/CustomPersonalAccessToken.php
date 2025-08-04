<?php

namespace App\Models\Sanctum;

use Laravel\Sanctum\PersonalAccessToken as SanctumToken;

class CustomPersonalAccessToken extends SanctumToken
{
    protected $connection; // ou defina dinamicamente

    public function getConnectionName()
    {
        // return session('user_connection', 'mysql');
    }
}
