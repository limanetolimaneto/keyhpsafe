<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use App\Models\Level;
use App\Models\Region;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

   
    protected $connection = 'tenant';
    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'status',
        'project',        //
        'ownership',      //
        'db_name',        //
        'regions_ids',    // List of regions the user has access to. (Object JSON)
        'default_region', // Primary region to be loaded when the user logs into the system
        'level_id', 
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'email_verified_at' => 'datetime',
        'regions_ids' => 'array',  // Adiciona a conversão para array
    ];


   
    public function level()
    {
        return $this->belongsTo(Level::class, 'level_id');
    }

    public function region(){
        return $this->belongsTo(Region::class, 'default_region');
    }

   

    // RECUPERA AS REGIOES EM QUE O USUARIO POSSUI ACESSO | CAMPO regions_ids: JSON 
    // RETRIEVES THE REGIONS THE USER HAS ACCESS TO | FIELD regions_ids: JSON
    public function getAdditionalRegionsAttribute()
    {
        if (is_array($this->regions_ids) && !empty($this->regions_ids)) {
            // Força a conexão dinâmica para a consulta da tabela regions
            return Region::on($this->getConnectionName()) // usa a mesma conexão do usuário
                        ->whereIn('id', $this->regions_ids)
                        // ->select('id', 'name', 'zones')
                        ->get();
        }
        return collect();
    }


    public function setConnectionNameDynamic($name)
    {
        // Verifica se o banco foi realmente configurado
        if (config("database.connections.tenant")) {
            $this->connection = 'tenant';
            $database = str_starts_with($name, 'keyhpsaf_')
                ? $name
                : 'keyhpsaf_' . $name;

            config(['database.connections.tenant.database' => $database]);
        } else {
            throw new \Exception("Conexão 'tenant' não configurada corretamente.");
        }
    }

    public function getConnectionName()
    {
        return $this->connection ?? config('database.default');
    }

}
