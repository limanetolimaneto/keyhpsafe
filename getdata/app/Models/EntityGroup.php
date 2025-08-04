<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\Region;

class EntityGroup extends Model
{
    use HasFactory;
    protected $connection = 'tenant';
    protected $table = 'entities_group'; 
    protected $fillable = [
        'user_id',
        'regions_ids',
        'name',
        'code',
        'display',
        'description',
        'public_exposure_evidence',
        'evdc',
        'notes',
        'img',
    ];
    protected $casts = [
        'regions_ids' => 'array',
    ];

    protected $appends = ['region_names'];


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


}
