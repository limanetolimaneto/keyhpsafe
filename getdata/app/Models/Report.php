<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Report extends Model
{
    use HasFactory;
    protected $connection = 'tenant';
    protected $fillable = [
        'name',
        'header',
        'title',
        'subtitle',
        'info1',
        'info2',
        'logo1',
        'logo2',
    ];
}
