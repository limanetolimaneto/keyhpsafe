<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PublicRegion extends Model
{
    use HasFactory;
    protected $table= 'public_region';
    protected $fillable = [
        'project_name',  
        'database_name', 
        'region_id',     
        'region_name',   
        'email_admin',   
        'public',        
        'created_at',    
        'updated_at',   
    ];
}
