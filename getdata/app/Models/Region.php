<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\Occurrence;

class Region extends Model
{
    use HasFactory;
    protected $connection = 'tenant'; 
    protected $fillable = [
        'user_id',      // FK 
        'name',         // String
        'description',  // String
        'visitors',     // String : *visitors array
        'active',       // String : *visitors array
        'public',
        'latitude',     // String : Used for leaflet JS
        'longitude',    // String : Used for leaflet JS
        'zones',        // (leaflet-react layers)
    ];

    public function occurrences(){
        return $this->hasMany(Occurrence::class, 'region_id', 'id'); // ou 'App\Models\Ocorrencia' se não usar import
        // 'region_id' = nome da FK na tabela occurrences
        // 'id' = nome da PK na tabela regions (padrão)
    }

}


// *visitors array
// [
//  visitorName-visitorEmail|                       -> name, email
//  listOccurrence-listRegion-listIncident|         -> 0/1
//  editOccurrence-editRegion-editIncident|         -> 0/1
//  deleteOccurrence-deleteRegion-deleteIncident|   -> 0/1
//  generateReport-createEditLayout                 -> 0/1
// ] 