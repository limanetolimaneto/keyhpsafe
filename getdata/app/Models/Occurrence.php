<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\Incident;

class Occurrence extends Model
{
    use HasFactory;
    protected $connection = 'tenant';
    protected $fillable = [
        'user_id', 
        'region_id', 
        'category_id', 
        'incident_id', 
        'pre_occurrence_id', 
        'date', 
        'incident_time', 
        'location', 
        'landmark', 
        'description', 
        'notes', 
        'extra_notes',
        'zone',
        'victim', 
        'offender', 
        'injured', 
        'deceased', 
        'entity_case',
        'media', 
        'media_id', 
        'notification_id', 
        'notification_responses_id', 
        'reported_time', 
    ];

    protected $casts = [
        'entity_case' => 'array',
    ];

    // Relacionamento => With
    public function user()
    {
        return $this->belongsTo(User::class);
    }
    public function incident()
    {
        return $this->belongsTo(Incident::class);
    }
}
