<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\Occurrence;

class Category extends Model
{
    use HasFactory;
    protected $connection = 'tenant';
    protected $fillable = [
        'user_id',
        'regions_ids', 
        'name',
        'description',
    ];
    protected $casts = [
        'regions_ids' => 'array',
    ];
    public function occurrences(){
        return $this->hasMany(Occurrence::class, 'category_id', 'id'); 
    }
}
