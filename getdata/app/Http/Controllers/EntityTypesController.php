<?php

namespace App\Http\Controllers;

use App\Models\EntityType as Type;
use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Region;
use App\Http\Controllers\UsersController as userStatic;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;


class EntityTypesController extends Controller
{
    public function index(Request $request){
        // == > SERAO LISTADOS APENAS OS TIPOS DE ENTIDADES RELACIONADOS AS REGIOES EM QUE O USUARIO ESTA RELACIONADO ==
        // == > PK regions.id -> FK entities_type.regions_ids -> FK users.regions_ids 
        // == VALIDACOES ==
            $userRegionIds = $request->user()->regions_ids;
            $types = Type::on('tenant')
                ->where(function($query) use ($userRegionIds) {
                    foreach ($userRegionIds as $regionId) {
                        $query->orWhereJsonContains('regions_ids', $regionId);
                    }
                })
                ->orderBy('id')
                ->get();
        
            // Exemplo de uso no loop
            foreach ($types as $type) {
                $regionNames = $type->region_names;
            }
            
        // == VALIDACOES ==

        // == RETORNO ==
            try {
                $userResp = userStatic::getUserDefault($request->user()->id);
                return response()->json([
                    "message" => "Entity Types Listed",
                    "content" => $types,
                    "user" => $userResp
                ], 200);
            } catch (\Throwable $th) {
                    \Log::error('Error listing entity types: ' . $th->getMessage());
                    return response()->json([
                        'message' => 'Error listing entity types:',
                        'content' => $th->getMessage()
                    ], 500);
            }
        // == RETORNO ==
    }

    public function store(Request $request){
        // == VALIDACOES ==
            try{
                $request->validate([
                    'name' => 'required|string',
                    'classification' => 'required|string',
                    'description' => 'nullable|string',
                    'notes' => 'nullable|string',
                ]);
            } catch (\Throwable $th) {
                \Log::error('Error validating entity type: ' . $th->getMessage());
                return response()->json([
                    'message' => 'Error validating entity type:',
                    'content' => $th->getMessage()
                ], 400);
            }
        // == VALIDACOES ==
        // == SALVANDO ==
            try {
                $userResp = userStatic::getUserDefault($request->user()->id);
                $type = Type::create([
                    'user_id' => $request->user()->id,
                    'regions_ids' => [$request->user()->default_region],    // categoryId: Nao e chave estrangeira - Nao possui dependencias
                    'name' => $request->name,
                    'classification' => $request->classification,
                    'description' => $request->description ?? null,
                    'notes' => $request->notes ?? null,
                ]);   
                return response()->json([
                    "message" => "Region created successfully",
                    "content" =>  'The entity type '.$request->name.' was created',
                    'user' => $userResp
                ], 200);
        
            } catch (\Throwable $th) {
                \Log::error('Error creating entity type: ' . $th->getMessage());
                return response()->json([
                    'message' => 'Error creating entity type:',
                    'content' => $th->getMessage()
                ], 500);
            }
        // == SALVANDO ==
        
    }

     public function update(Request $request , $id){
        // == VALIDACOES ==
            try {
                    if(!is_string($request->name) || strlen($request->name) == 0 || is_null($request->name)){
                        return response()->json([
                            'message' => 'Validatig name field error',
                            'content' => 'The name field is required'
                        ]);
                    }
                    $name = $request->name;
                    // == VALIDA REGIONS ==
                    $regions_ids = [];
                    if(count($request->regions)==0){
                        return response()->json([
                            'message' => 'Error Validating region of the type',
                            'content' => 'Your entity type must be linked to at least one Region'
                        ]);
                    }else{
                        $regions_ids = array_column($request->regions,'id');
                    }
            } catch (\Throwable $th) {
                \Log::error('Error validating entity type: ' . $th->getMessage());
                return response()->json([
                    'message' => 'Error validating entity type:',
                    'content' => $th->getMessage()
                ], 200);
            }
        // == VALIDACOES ==
        // == SALVANDO ==
            try {
                Type::on('tenant')->where('id',$id)->update([
                    'name' => $name,
                    'description' => $request->description?? null,
                    'notes' => $request->notes?? null,
                    'regions_ids' => $regions_ids,
                ]);   
                $userResp = userStatic::getUserDefault($request->user()->id);
                return response()->json([
                    'message' => 'Entity Case Updated Successfully',
                    'content' => 'The entity type '.$name.' was updated',
                    'user' => $userResp,
                ], 200);
        
            } catch (\Throwable $th) {
                \Log::error('Error updating entity type: ' . $th->getMessage());
                return response()->json([
                    'message' => 'Error updating entity type:',
                    'content' => $th->getMessage()
                ], 500);
            }
        // == SALVANDO ==
    }

}
