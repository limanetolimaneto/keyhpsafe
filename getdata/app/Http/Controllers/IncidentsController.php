<?php

namespace App\Http\Controllers;
use Illuminate\Http\Request;
use App\Models\Incident;
use App\Models\Category;
use App\Models\User;
use App\Models\Region;
use App\Http\Controllers\UsersController as userStatic;

class IncidentsController extends Controller
{
    public function index(Request $request){
        // == > SERAO LISTADOS APENAS OS INCIDENTES CUJAS CATEGORIAS POSSUEM RELACAO COM AS REGIOES ACESSIVEIS PELO USUARIO LOGADO ==
        // == > FK -> incidents.category | categories.regions_ids | users.regions_ids ==
        // == VALIDACOES ==
            $userRegionIds =  $request->user()->regions_ids;
            $incidents = Incident::on('tenant')->orderBy('id')
                ->with('category') // Eager loading dos dados da categoria
                ->whereHas('category', function ($query) use ($userRegionIds) {
                    $query->where(function ($q) use ($userRegionIds) {
                        foreach ($userRegionIds as $regionId) {
                            $q->orWhereRaw("JSON_CONTAINS(regions_ids, ?)", [json_encode($regionId)]);
                        }
                    });
                })
                ->get();
        // == VALIDACOES ==

        // == RETORNO ==
            try {
                $incident = Incident::on('tenant')->with('category')->whereHas('category')->get();
                return response()->json([
                    "message" => "Incidents Listed",
                    "content" => $incidents
                ], 200);
            } catch (\Throwable $th) {
                    \Log::error('Error listing incidents: ' . $th->getMessage());
                    return response()->json([
                        'message' => 'Error listing incidents:',
                        'content' => $th->getMessage()
                    ], 500);
            }
        // == RETORNO ==
    }


    public function filter(Request $request){
        // == VERIFICA FILTROS == //
            $userRegionIds =  $request->user()->regions_ids;
            $incidents = Incident::on('tenant')->orderBy('id')
                ->with('category') // Eager loading dos dados da categoria
                ->whereHas('category', function ($query) use ($userRegionIds) {
                    $query->where(function ($q) use ($userRegionIds) {
                        foreach ($userRegionIds as $regionId) {
                            $q->orWhereRaw("JSON_CONTAINS(regions_ids, ?)", [json_encode($regionId)]);
                        }
                    });
                });
            
            $cat = $request->input('filter.category_id');
            if($cat){
                $incidents->where('category_id',$cat);
            }
            $resp = $incidents->get();
        // == VERIFICA FILTROS == //
        // == RETORNO ==
            try {
                $userResp = userStatic::getUserDefault($request->user()->id);
                return response()->json([
                    "message" => "Incidents Listed",
                    "content" => $resp,
                    "user" => $userResp
                ], 200);
            } catch (\Throwable $th) {
                    \Log::error('Error listing incidents: ' . $th->getMessage());
                    return response()->json([
                        'message' => 'Error listing incidents:',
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
                    'category' => 'required|integer'
                ]);
            } catch (\Throwable $th) {
                \Log::error('Error validating incidents: ' . $th->getMessage());
                return response()->json([
                    'message' => 'Error validating incidents:',
                    'content' => $th->getMessage()
                ], 400);
            }
        // == VALIDACOES ==
        // == SALVANDO ==
            try {
                $userResp = userStatic::getUserDefault($request->user()->id);
                $incident = Incident::create([
                    'user_id' => $request->user()->id,
                    'category_id' => $request->category,    // categoryId: Nao e chave estrangeira - Nao possui dependencias
                    'name' => $request->name,
                    'description' => $request->description,
                ]);   
                return response()->json([
                    "message" => "Region created successfully",
                    "content" =>  'The incident '.$request->name.' was created',
                    'user' => $userResp
                ], 200);
        
            } catch (\Throwable $th) {
                \Log::error('Error creating incident: ' . $th->getMessage());
                return response()->json([
                    'message' => 'Error creating incident:',
                    'content' => $th->getMessage()
                ], 500);
            }
        // == SALVANDO ==
        
    }

    public function update(Request $request, $id){
        // == VALIDACOES ==
           // == VERIFICA SE O INCIDENTE E PADRAO ==
            try {
                    $name = $request->name;
                    $description = $request->description;
                } catch (\Throwable $th) {
                    \Log::error('Error validating incident: ' . $th->getMessage());
                    return response()->json([
                        'message' => 'Error validating incident:',
                        'content' => $th->getMessage()
                    ], 400);
                }
        // == VALIDACOES ==
        // == ATUALIZANDO ==
            try {
                $incident = Incident::on('tenant')->where('id',$id)->update([
                    'name' => $name,
                    'description' => $description ?? null
                ]);
                $userResp = userStatic::getUserDefault($request->user()->id);
                $response = $this->relatedIncidents($userResp->regions_ids);
                return response()->json([
                    'message' => 'Region updated successfully',
                    'content' => [$name,$response],
                    'user'=> $userResp,
                ], 200);
            } catch (\Throwable $th) {
                \Log::error('Error updating incident: ' . $th->getMessage());
                return response()->json([
                    'message' => 'Error updating incident:',
                    'content' => $th->getMessage()
                ], 500);
            }
        // == ATUALIZANDO ==
       
    }

    public function delete(Request $request, $id){
        // == VALIDACOES ==
            try {
                // == VERIFICA SE O INCIDENT E PADRAO || ID = [1,2,3]
                if($id < 4){
                    return response()->json([
                        'message' => 'This incident cannot be deleted',
                        'content' => 'MAIN INCIDENT.'
                    ], 400); 
                }
                // VERIFICA SE O INCIDENTE EXISTE E SE EXISTEM OCORRENCIAS RELACIONADAS
                $incident = Incident::find($id);
                $name = $incident->name;
                if (!$incident) {
                    return response()->json(['message' => 'Incident not found'], 404);
                }
                
                if ($incident->occurrences()->exists()) {
                    return response()->json([
                        'message' => 'This Incident cannot be deleted',
                        'content' => 'There are related occurrences.'
                    ], 400); 
                }
            } catch (\Throwable $th) {
                \Log::error('Error validating incident: ' . $th->getMessage());
                return response()->json([
                    'message' => 'Error validating incident:',
                    'content' => $th->getMessage()
                ], 400);
            }
        // == VALIDACOES ==
        // == DELETANDO ==
            try {
                $incident->delete();
                $userResp = userStatic::getUserDefault($request->user()->id);
                $response = $this->relatedIncidents($userResp->regions_ids);
                return response()->json([
                    'message' => 'Incident deleted successfully',
                    'content' => [$name,$response],
                    'user' => $userResp
                ], 200);
            } catch (\Throwable $th) {
                \Log::error('Error deleting incident: ' . $th->getMessage());
                return response()->json([
                    'message' => 'Error deleting incident:',
                    'content' => $th->getMessage()
                ], 400);
            }
        // == DELETANDO ==
        

    }

// ================================================================================================
// == FUNCOES ESTATICAS REUTILIZAVEIS =============================================================  
    // == 1. relatedIncidents($userRegionIds) ===============================
        // == FILTRA INCIDENTES CUJA CATEGORIA POSSUI REGIOES EM COMUM COM O USUARIO ==============
        public static function relatedIncidents($userRegionIds){
            $incidents = Incident::on('tenant')->orderBy('id')
                ->with('category') // Eager loading dos dados da categoria
                ->whereHas('category', function ($query) use ($userRegionIds) {
                    $query->where(function ($q) use ($userRegionIds) {
                        foreach ($userRegionIds as $regionId) {
                            $q->orWhereRaw("JSON_CONTAINS(regions_ids, ?)", [json_encode($regionId)]);
                        }
                    });
                })
                ->get();
            return $incidents;
        }
    // == 1. relatedIncidents() ===================================================================

   
}
