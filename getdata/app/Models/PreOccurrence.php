<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PreOccurrence extends Model
{
    use HasFactory;
    protected $connection = 'tenant';
    protected $fillable = [
        'user_id',
        'region_id',
        'location',
        'landmark',
        'description',
        'date',
        'time',
        'media',
        'media_id',
        'status',
        'occurrence_id',
        'created_at',
        'updated_at',
    ];
}