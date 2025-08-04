<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Notification extends Model
{
    use HasFactory;
    protected $fillable = [
        'occurrence_id', 
        'user_admin_id', 
        'user_origin_id', 
        'region_id', 
        'message', 
        'media_request', 
        'status'
    ];
}
