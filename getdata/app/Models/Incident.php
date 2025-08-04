<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\Category;


class Incident extends Model
{
    use HasFactory;
    protected $connection = 'tenant';
    protected $fillable = [
        'user_id',
        'category_id',
        'name',
        'description',
    ];
  
    // funcao para criar dependencia de chave estrangeira
    public function occurrences(){
        return $this->hasMany(Occurrence::class, 'incident_id', 'id'); 
    }

    // funcao para criar query com join 
    public function category(){
        return $this->belongsTo(Category::class, 'category_id');
    }

}
