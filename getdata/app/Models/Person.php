<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Person extends Model
{
    use HasFactory;
    protected $fillable = [
        'user_id', 
        'region_id', 
        'media_id', 
        'name', 
        'nickname', 
        'address', 
        'notes', 
        'role'];
}
