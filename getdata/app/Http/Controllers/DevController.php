<?php

namespace App\Http\Controllers;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\File;


use App\Models\User;
use App\Models\Region;
use App\Models\Category;
use App\Models\Incident;

use  App\Models\Occurrence;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Config;


class DevController extends Controller
{
    public function sqlOcc(){
        $occ = base_path('database/json/occ.json');
        $json = File::get($occ);
        $data = json_decode($json);
       
        $banco = 'getdata_3';
        Config::set('database.connections.tenant.database', $banco);
        DB::purge('tenant');
        DB::reconnect('tenant');

        $mensagem = 'inicio';
        foreach ($data as $key => $value) {
            $vitima = ($value->victm!=="")?$value->victm:null;
            $infrator = ($value->offender!=="")?$value->offender:null;
            $injured = (is_numeric($value->injured))?$value->injured:null;
            DB::connection('tenant')->table('occurrences')->insert([
                'user_id' => 1,
                'region_id' => 1,
                'category_id' => $value->category_id,
                'incident_id' => $value->incident_id,

                'date' => $value->date,                      
                'incident_time' => $value->incident_time,             
                'reported_time' => $value->incident_time,             
                'location' => $value->location,         

                'description' => $value->description,               
                'notes' => $value->notes,                     
                'extra_notes' => $value->extra_notes,   
                
                'victim' => $vitima,
                'offender' => $infrator,
                'injured' => $injured,                   
                'deceased' => $value->deceased,                  
                
                'created_at' => now(),
                'updated_at' => now(),
                
            ]);



           
        }
        $mensagem = 'fim';
        dd($mensagem);
    }









    //  OPTIONS
    //  1 - TRUNCATE ->  User::truncate()
    //      Zera o auto-incremento (id volta para 1)
    //  2 - DELETE -> User::query()->delete()
    //      Pode ser usado com filtros, se quiser excluir só alguns
    //  3 - DESTROY -> User::destroy(*) *id ou array de ids



    public function freshDatabase(){
        User::truncate();
        Region::truncate();
        Category::truncate();
        Incident::truncate();   
    }

    public function setDatabase(){
        $user = new User();
        $user::create([
            'name' => 'admin',
            'email' => 'admin@email.com',
            'password' => Hash::make('123'),
            'status' => 'active',
            'level' => 'admin',
        ]);

        $region = new Region();
        $region::create([
            'userId' => '1',
            'name' => 'Main Region',
            'description' => 'Default Region',
            'visitors' => null,
            'map' => null,
        ]);
        
        $category = new Category();
        $category::create([
            'userId' => '1',
            'name' => 'Criminal',
        ]);

        $incident = new Incident();
        $incident::create([
            'userId' => '1',
            'categoryId' => '1',
            'name' => 'Shooting',   
        ]);
        
    }


    
}
