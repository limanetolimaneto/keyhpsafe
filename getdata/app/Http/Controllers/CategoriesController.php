<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\User;
use App\Models\Region;
use App\Models\Incident;
use Illuminate\Http\Request;
use App\Http\Controllers\UsersController as userStatic;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

class CategoriesController extends Controller
{
    protected $connection = 'tenant';

    public function index(Request $request){
        // == O FILTRO DE CATEGORIAS E BASEADO NAS REGIOES 
        // == SERAO LISTADAS/RETORNADAS APENAS AS CATEGORIAS RELACIONADAS AS MESMAS REGIOES AS QUAIS O USUARIO LOGADO ESTA RELACIONADO 
        // == VALIDACOES ==
            // == PARA REQUISICOES FEITAS PELO USUARIO COM NIVEL DE ACESSO ==
                // == ADMIN => RETORNA TODAS AS CATEGORIAS EXISTENTES NO BANCO
                // == OUTROS => RETORNA AS CATEGORIAS RELACIONADAS AS REGIOES AS QUAIS O USUARIO POSSUI ACESSO
                // == EX.: categories.regions_ids = users.regions_ids  
                // == OBS.: O NIVEL DE ACESSO ADMIN POSSUI POR PADRAO O ID = 1
            // == FILTRA AS CATEGORIAS RELACIONADAS AS MESMAS REGIOES QUE O O USUARIO LOGADO ESTA RELACIONADO
                try {
                    $userRegionIds = $request->user()->regions_ids;
                    $regionNames = Region::on('tenant')->get(['id', 'name'])->keyBy('id')->toArray();
                    $catIds = Category::on('tenant')->get();
                    $arrayCategory = [];
                    foreach ($catIds as $item) {
                        $newRegions = [];
                        $check = false;
                        foreach ($item->regions_ids as $regionId) {
                            if(isset($regionNames[$regionId]) && in_array($regionId, $userRegionIds)){
                                $newRegions[] = [
                                    'id' => $regionId,
                                    'name' => $regionNames[$regionId]['name']  
                                ];
                                $check = true; 
                            }
                        }
                        if($check){
                            $arrayCategory[] = ['id'=>$item->id,
                                                'name' => $item->name,
                                                'description' => $item->description,
                                                'regions_ids' => $item->regions_ids,
                                                'regions'=>$newRegions,
                                            ];
                        }
                    }
                } catch (\Throwable $th) {
                    \Log::error('Validating data error: ' . $th->getMessage());
            
                    return response()->json([
                        'message' => 'Validating data error:s',
                        'content' => $th->getMessage()
                    ], 500);
                }            
        // == VALIDACOES ==
        // == RETORNO ==
            try {
                $userResp = userStatic::getUserDefault($request->user()->id);
                return response()->json([
                    'message' => 'Categories filtered successfully',
                    'content' => $arrayCategory,
                    'user' => $userResp,
                ], 200);
        
            } catch (\Throwable $th) {
                \Log::error('Error filtering categories: ' . $th->getMessage());
                return response()->json([
                    'message' => 'Error filtering categories:',
                    'content' => $th->getMessage()
                ], 500);
            }
        // == RETORNO ==
    }
    
    public function store(Request $request){
        // == VALIDACOES ==
            try {
                $name = $request->name;
                $description = $request->description;
                $region_id = intVal($request->region_id);
            } catch (\Throwable $th) {
                \Log::error('Error validating category: ' . $th->getMessage());
                return response()->json([
                    'message' => 'Error validating category:',
                    'content' => $th->getMessage()
                ], 200);
            }

        // == VALIDACOES ==
        // == SALVANDO ==
            try {
                $category = Category::on('tenant')->create([
                    'user_id' => $request->user()->id,
                    'regions_ids' => [$region_id],
                    'name' => $name,
                    'description' => $description,
                ]);   
                $userResp = userStatic::getUserDefault($request->user()->id);
                return response()->json([
                    'message' => 'Category created successfully',
                    'content' => 'The category '.$name.' was created',
                    'user' => $userResp,
                ], 200);
        
            } catch (\Throwable $th) {
                \Log::error('Error creating category: ' . $th->getMessage());
                return response()->json([
                    'message' => 'Error creating category:',
                    'content' => $th->getMessage()
                ], 500);
            }
        // == SALVANDO ==
    }

    public function update(Request $request , $id){
        // == VALIDACOES ==
            try {
                $name = $request->name;
                $description = $request->description;
                $regions_ids_full = $request->regions;
                $regions_ids = array_map(fn($item)=>$item['id'],$regions_ids_full);
            } catch (\Throwable $th) {
                \Log::error('Error validating category: ' . $th->getMessage());
                return response()->json([
                    'message' => 'Error validating category:',
                    'content' => $th->getMessage()
                ], 200);
            }
        // == VALIDACOES ==

        // == SALVANDO ==
            try {
                $category = Category::on('tenant')->where('id',$id)->update([
                    'user_id' => $request->user()->id,
                    'name' => $name,
                    'description' => $description,
                    'regions_ids' => $regions_ids,
                ]);   
                $userResp = userStatic::getUserDefault($request->user()->id);
                return response()->json([
                    'message' => 'Category created successfully',
                    'content' => 'The category '.$name.' was updated',
                    'user' => $userResp
                ], 200);
        
            } catch (\Throwable $th) {
                \Log::error('Error updating category: ' . $th->getMessage());
                return response()->json([
                    'message' => 'Error updating category:',
                    'content' => $th->getMessage()
                ], 500);
            }
        // == SALVANDO ==
    }

    public function delete(Request $request, $id){
        // == VALIDACOES ==
            // == VERIFICA SE A CATEGORIA POSSUI INCIDENTES RELACIONADOS
                $related = Incident::on('tenant')->where('category_id',$id)->first();
                if($related){
                    return response()->json([
                        'message' => 'This category cannot be deleted',
                        'content' => 'There are related incidents.'
                    ], 400); 
                }    
            // == VERIFICA SE A CATEGORIA E PADRAO => ID [1,2,3]
                if($id < 4){
                    return response()->json([
                        'message' => 'This category cannot be deleted',
                        'content' => 'Default category.'
                    ], 400); 
                }
        // == VALIDACOES ==
        
        // == DELETANDO ==
            try {
                $category = Category::on('tenant')->find($id);
                $name = $category->name;
                $category->delete();
                $userResp = userStatic::getUserDefault($request->user()->id);
                return response()->json([
                    'message' => 'Category deleted successfully',
                    'content' => 'The category '.$name.' was deleted',
                    'user' => $userResp,
                ], 200);
            } catch (\Throwable $th) {
                \Log::error('Error deleting category: ' . $th->getMessage());
                return response()->json([
                    'message' => 'Error deleting category:',
                    'content' => $th->getMessage()
                ], 500);
            }
        // == DELETANDO ==

    }

    public function filter(Request $request){

    }

   
}
