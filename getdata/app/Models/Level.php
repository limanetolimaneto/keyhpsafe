<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\User;

class Level extends Model
{
    protected $connection;

    use HasFactory;
    protected $fillable = [
        'user_id', 
        'region_id', 
        'name', 
        'description', 
        'access'
    ];

    public function users(){
        return $this->hasMany(User::class, 'level_id', 'id');
    }




}
