<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\Regions;
use App\Models\EntityType;
use App\Models\EntityGroup;

class Entity extends Model
{
    use HasFactory;
    protected $connection = 'tenant';
    protected $table = 'entities'; 
    protected $fillable = [
        'user_id',
        'entities_group_id',
        'entities_type_id',
        'regions_ids',
        'name',
        'code',
        'display',
        'description',
        'public_exposure_evidence',
        'notes',
        'img',
        'offender_occurrences',
        'victim_occurrences',
        'just_occurrences',
    ];
    protected $casts = [
        'regions_ids' => 'array',
    ];

    protected $appends = ['region_names'];


    // public function getRegionNamesAttribute() {
    //     return Region::on('tenant')->whereIn('id', $this->regions_ids)->pluck('name');
    // }
    public function getRegionNamesAttribute() {
        return Region::on('tenant')
            ->whereIn('id', $this->regions_ids)
            ->select('id', 'name') // Seleciona id e name
            ->get() // Traz a coleção completa
            ->map(function ($region) {
                return [
                    'id' => $region->id,
                    'name' => $region->name
                ];
            });
    }
    


    // funcao para criar query com join 
        public function type(){
            return $this->belongsTo(EntityType::class, 'entities_type_id');
        }
    // funcao para criar query com join 
        public function group(){
            return $this->belongsTo(EntityGroup::class, 'entities_group_id');
        }

  
}
