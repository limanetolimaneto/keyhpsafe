<?php

namespace App\Http\Controllers;
use App\Models\Region;
use App\Models\User;
use Illuminate\Http\Request;
use App\Models\Occurrence;
use App\Models\Category;
use App\Models\Incident;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use App\Http\Controllers\UsersController as userStatic;
use App\Models\PublicRegion;
use App\Models\Projects;

class RegionsController extends Controller
{
    protected $connection = 'tenant';

    public function store(Request $request){
        // == VALIDACOES (region - native - 'visitor') ==
            try {
                // == 1. RECUPERA E VALIDA A REGIAO {region} RECEBIDA ==
                // == 2. VERIFICA SE EXITE USUARIO NATIVO A RECEBER O ID DA NOVA REGIAO + VALIDA {native} ==
                // == 3. VERIFICA SE EXITE USUARIO CONVIDADO A RECEBER O ID DA NOVA REGIAO + VALIDA {visitor} ==
                    $regionValidated = $request->validate([
                        'region' => 'required|json',
                        'native' => 'nullable|json',
                        // 'visitor' => 'nullable|json',
                    ]);
                    $region = json_decode($request->region);
                    $native = json_decode($request->native); 
                    // $visitor = json_decode($request->visitor); 
            } catch (\Throwable $th) {
                \Log::error('Validating data error: ' . $th->getMessage());
                return response()->json([
                    'message' => 'Validating data error',
                    'content' => $th->getMessage()
                ], 500);
            }
        // == VALIDACOES (region - native - 'visitor') ==
        try {
            // == ADICIONA UM NOVO REGISTRO NA TABELA regions == 
                Region::on('tenant')->create([ 
                    'user_id' => intVal($region->user_id),
                    'name' => $region->name,
                    'description' => $region->description,
                    'latitude' => $region->latitude,
                    'longitude' => $region->longitude,
                    'active' => false,
                ]);
            // == RECUPERA O ID DA ULTIMA REGIAO SALVA
                $lastRegion = Region::on('tenant')->latest()->first();  
            // == CRIA O ARRAY errorAdding PARA GUARDAR POSSIVEIS ERROS DE INCLUSAO DE REGIAO NA TABELA DO USUARIO
                $content = 'Region '.$lastRegion->name.' available ';
                $userNewMessage = '';
            // == 1. ADICIONA O ID DA NOVA REGIAO NA COLUNA regions_ids DA TABELA categories (APENAS CATEGORIAS PADRAO => id:1, 2 e 3) ==
            // == 2. ADICIONA O ID DA NOVA REGIAO NA COLUNA regions_ids DA TABELA indicents (APENAS INCIDENTES PADRAO => id:1, 2 e 3) ==
                for ($i=1; $i < 4; $i++) { 
                    $this->handleRegionIdCategoryIncident($lastRegion->id, 'categories', $i, true);
                    $this->handleRegionIdCategoryIncident($lastRegion->id, 'incidents', $i, true);
                }
            // == ADICIONA O ID DA NOVA REGIAO NA COLUNA regions_ids DA TABELA users =
                // == 1. NA TABELA DO USUARIO LOGADO
                    $this->handleRegionId($lastRegion->id, $request->user()->email, true);
                    $userNewMessage = 'Users with access to the created region <br/> '.$request->user()->email;
                // == 2. NA TABELA DO(S) USUARIO(S) NATIVOS CASO O ARRAY native POSSUA ITENS
                    if(count($native) > 0){
                        foreach ($native as $value) {
                            if($this->handleRegionId($lastRegion->id, $value, true)){
                                $userNewMessage .= '<br/>'.$value;
                            }
                        } 
                        $content .= $userNewMessage;
                    }
            // == RECUPERA USUARIO LOGADO E RETORNA JSON COM STATUS 200
                $userResp = userStatic::getUserDefault($request->user()->id);
            // == VERIFICA SE HA ERROS COLETADOS NA VARIAVEL $errorAdding ==
                return response()->json([
                    'message' => 'Region created successfully',
                    'content' =>  $content,
                    'user' => $userResp,
                ], 200);
            } catch (\Throwable $th) {
                \Log::error('Creating region error: ' . $th->getMessage());
                return response()->json([
                    'message' => 'Internal server error',
                    'content' => $th->getMessage()
                ], 500);
            }
    }

    public function delete(Request $request, $id){
        // == VALIDACOES ($id - default region - dependencias: ocorrencias, categorias e incidents )==
            try {
                // == RECUPERA A REGIAO PELO ID RECEBIDO + FILTRA A REGIAO REGIAO PADRAO (ID === 1 )
                    $region = Region::on('tenant')->find($id);
                    if($id == 1 || !$region ){
                        return response()->json([
                            'message' => 'Region validation error!',
                            'content' => 'You cannot delete a default region or a region with a null id value.',
                        ],200);
                    }
                // == RECUPERA A REGIAO PELO ID RECEBIDO + FILTRA A REGIAO REGIAO PADRAO (ID === 1 )

                // == VERIFICA SE A REGIAO POSSUI RELACAO DE DEPENDENCIA COM OCORRENCIAS, CATEGORIAS OU INCIDENTS
                    // == >>> validacao de categoria e incidents a ser finalizada <<< ==
                    if ($region->occurrences()->exists()) {
                        return response()->json([
                            'message' => 'This region cannot be deleted',
                            'content' => 'There are related dependencies :<br/> occurrences/categories/incidents.'
                        ], 200); 
                    }
                // == VERIFICA SE A REGIAO POSSUI RELACAO DE DEPENDENCIA COM OCORRENCIAS, CATEGORIAS OU INCIDENTS
            } catch (\Throwable $th) {
                \Log::error('Validating region error: ' . $th->getMessage());
                return response()->json([
                    'message' => 'Validating region error',
                    'content' => $th->getMessage()
                ], 500);
            }
        // == VALIDACOES ($id - default region - dependencias: ocorrencias, categorias e incidents )==
        
        // == DELETING ==
            try {
                // == 1. DELETA O REGISTRO NA TABELA regions ==
                    $content = 'The region '.$region->name.' was deleted! ';
                    $region->delete();
                // == 2. DELETA O REGISTRO NA TABELA users ==
                    $users = User::on('tenant')->get();
                    $userDelMessage = '';
                    foreach ($users as $value) {
                        if($this->handleRegionId($id, $value->email, false)){
                            $userDelMessage .= '<br/>'.$value->name;
                        }
                    }
                    $content .= '<br/> Region removed from the records of the following user(s): '.$userDelMessage;
                // == 3. DELETA O REGISTRO NAS TABELAS categories e incidents ==
                    for ($i=1; $i < 4; $i++) { 
                        $this->handleRegionIdCategoryIncident($id, 'categories', $i, false);
                        $this->handleRegionIdCategoryIncident($id, 'incidents', $i, false);
                    }
                $userResp = userStatic::getUserDefault($request->user()->id);
                return response()->json([
                    'message' => 'Region deleted successfully',
                    'content' => $content,
                    'user' => $userResp
                ], 200);
            } catch (\Throwable $th) {
                \Log::error('Deleting region error: ' . $th->getMessage());
                return response()->json([
                    'message' => 'Deleting region error',
                    'content' => $th->getMessage()
                ], 500);
            }
        // == DELETING ==
    }

    public function update(Request $request, $id){
        // == VALIDACOES ($id - description )==
            $region = Region::on('tenant')->find($id);
            $description = $request->description;
            $name = $request->name;
            $public = $request->public;
            if(!$region){
                return response()->json([
                    'message' =>  "Region inaccessible",
                    'content' => "Check if this record is active or if the description field is null."
                ], 200);
            }
            $validated = $request->validate([
                    'description' => 'nullable|string',
                    'zones' => 'nullable|json',
                    'public' => 'nullable|boolean',
                ]);
          
        // == VALIDACOES ($id - description )==

        // == ATUALIZANDO ==
            try {
                // == ATUALIZA REGIAO COM VALOR RECEBIDO
                    $region->update($validated);      
                // == RECUPERA USUARIO LOGADO COM A REGIAO ATUALIZADA
                    $userResp = userStatic::getUserDefault($request->user()->id);
                // ==  RECUPERA TODAS AS REGIOES
                    $allRegions = Region::on('tenant')->get();
                    $active = Region::on('tenant')->find($id);
               
                // ======================================================== //
                // == ATUALIZA TABELA PUBLIC REGIN NO BANCO GETDATA_MAIN == //    
                    // == VERIFICA SE EXISTE REGISTRO EM: getdata_main.public_region
                        $publicRegion = PublicRegion::on('mysql')
                                                    ->where('database_name',$request->user()->db_name)
                                                    ->where('region_id',$id)
                                                    ->first();
                        if (!is_null($publicRegion)) {                        // == 1. JA EXISTE REGISTRO
                            if($public){                                      
                                $publicRegion->update(['public' => true]);      //  == 1.1 INSTRUCAO ALTERA public => true
                            }else{
                                $publicRegion->update(['public' => false]);     //  == 1.1 INSTRUCAO ALTERA public => false
                            }
                        }else{                                                // == 2. NAO EXISTE REGISTRO 
                            $email_admin = Projects::where('databasename',$request->user()->db_name)
                                                        ->first()->administrator;
                            PublicRegion::create([
                                'project_name' => $request->user()->project,
                                'database_name' => $request->user()->db_name,
                                'region_id' => $id,
                                'region_name' => $name,
                                'email_admin' => $email_admin,
                                'public' => $public,
                            ]);
                        }
                // ======================================================== //
                // == RECUPERA REGIOES ACESSIVEIS PELO USUARIO LOGADO (TABELA ATUALIZADA)
                    $regionIds = $request->user()->regions_ids;
                    $regionDataResp = Region::whereIn('id', $regionIds)->get();
                return response()->json([
                    'message' => 'Region updated successfully',
                    'content' => [$region->name, $allRegions, $active, $regionDataResp],
                    'user' => $userResp
                ], 200);
            } catch (\Throwable $th) {
                \Log::error('Updating region error: ' . $th->getMessage());
                return response()->json([
                    'message' => 'Updating region error',
                    'content' => $th->getMessage()
                ], 500);
            }
        // == ATUALIZANDO ==
    }
    
    public function index(Request $request){
        try {
            $region = Region::on('tenant')->get();
            return response()->json([
                "message" => "Region Listed",
                "content" => $region
            ], 200);
        } catch (\Throwable $th) {
            \Log::error('Listing region error: ' . $th->getMessage()); 
            return response()->json([
                'message' => 'An internal server error occurred'], 500);
        }
    }

    public function filter(Request $request)
    {
        try {
            // $query = Region::query();
            // $active = $request->input('filter.active');
            // if($active){
            //     $query->where('active', $active);
            // }
            // $resp = $query->get();
            $userResp = userStatic::getUserDefault($request->user()->id);
            return response()->json([
                'message' => 'Regions filtered successfully',
                // 'content' => $resp,
                'user' => $userResp,
            ], 200);
    
        } catch (\Throwable $th) {
            \Log::error('Error filtering regions: ' . $th->getMessage());
    
            return response()->json([
                'message' => 'An internal server error occurred.',
                'content' => $th->getMessage()
            ], 500);
        }
    }

   

   

    // ================================================================================================
    // == FUNCOES ESTATICAS REUTILIZAVEIS =============================================================

        // 1. == handleRegionId($regionId, $userEmail, $addRemove) REMOVE ID OF THE REGION FROM regions_ids of the users TABLE ==
            // == $regionId => id da regiao que sera adicionada/removida da coluna regions_ids do usuario
            // == $userId => id do usuario cuja coluna regins_ids recebera/excluira a regiao ($regionId)
            // == $addRemove => true => adiciona | false => remove
                public static function handleRegionId(int $regionId, string $userEmail, bool $addRemove){
                    // == RECUPERA O ARRAY regions_ids DA TABELA users
                        $user = User::on('tenant')->where('email',$userEmail)->get('regions_ids');
                        $regionArray = $user[0]->regions_ids;
                        // == 1. TRUE = ADD region_id FROM users TABLE 
                            if($addRemove && !in_array($regionId, $regionArray)){
                                $regionArray [] = $regionId;     
                                User::on('tenant')->where('email',$userEmail)->update(['regions_ids'=> Json_encode($regionArray)]);
                                return true;
                        // == 2. FALSE = REMOVE region_id FROM users TABLE 
                            }elseif (!$addRemove && in_array($regionId, $regionArray)){
                                $regionArray = array_filter($regionArray, function($value) use ($regionId) {
                                    return $value !== $regionId;
                                });
                                User::on('tenant')->where('email',$userEmail)->update(['regions_ids'=> Json_encode($regionArray)]);
                                return true;
                            }elseif(!$addRemove && !in_array($regionId, $regionArray)){
                                return false;
                            }
                } 
        // 1. == handleRegionId($regionId, $userEmail, $addRemove) == 

        // 2. == handleRegionIdCategoryIncident($regionId, $table, $tableId, $addRemove) REMOVE ID OF THE REGION FROM categories/incidents ==
            public static function handleRegionIdCategoryIncident(int $regionId, string $table, int $tableId, bool $addRemove)
            {
                if ($table === 'categories') { $model = Category::on('tenant')->find($tableId);
                } elseif ($table === 'incidents') { $model = Incident::on('tenant')->find($tableId);
                } else { return;  // Tabela inválida, pode logar ou lançar exceção
                }
                if ($model) {
                    $regionsIds = $model->regions_ids ?? [];
                    if ($addRemove) {  // Adicionar se não existir
                        if (!in_array($regionId, $regionsIds)) {
                            $regionsIds[] = $regionId;
                        }
                    } else {  // Remover se existir
                        if (in_array($regionId, $regionsIds)) {
                            $regionsIds = array_filter($regionsIds, fn($id) => $id != $regionId);
                        }
                        
                    }
                    
                    $model->regions_ids = $regionsIds;
                    $model->save();
                }
            }
        // 2. == handleRegionIdCategoryIncident($regionId, $categoryIncident, $categoryIncidentId, $addRemove) REMOVE ID OF THE REGION FROM categories/incidents ==

    // == FUNCOES ESTATICAS REUTILIZAVEIS =============================================================
    // ================================================================================================

    // public function storeRandom(Request $request){
    //     $valueVisitor = RegionsController::checkVisitorArray($request->invitedUser);            // Make sure the array isn't just a single item 
    //     $region = Region::create([
    //         'user_id' => $request->userId,
    //         'name' => $request->name,
    //         'description' => $request->description,
    //         'visitors' => $valueVisitor
    //     ]);   
    //     return response()->json([
    //         "message" => "Region created successfully",
    //         "content" =>  $request->name
    //     ], 200);
    // }

    // static function checkVisitorArray($array){
    //     if(count($array)<=1){
    //         return null;
    //     }
    //     $content = array_slice($array, 0, -1);
    //     $response = array_map(fn($item) => 
    //                                 $item['visitorName'].'-'.$item['visitorEmail'].'|'.
    //                                 (int)$item['listOccurrence'].'-'.(int)$item['listRegion'].'-'.(int)$item['listIncident'].'|'.
    //                                 (int)$item['editOccurrence'].'-'.(int)$item['editRegion'].'-'.(int)$item['editIncident'].'|'.
    //                                 (int)$item['deleteOccurrence'].'-'.(int)$item['deleteRegion'].'-'.(int)$item['deleteIncident'].'|'.
    //                                 (int)$item['generateReport'].'-'.(int)$item['createEditLayout']
    //                                 , $content);
    //     return implode(',',$response);
    // }
    
    // public function emailVerify(Request $request){
    //     $request->validate([                                       // Error JSON Response format =  422 Unprocessable Entity
    //         'email' => 'required|exists:users,email', // { {  "message": "The email must be a valid email address.",
    //     ]);                                                        //      "errors":{"email":["The email must be a valid email address."]}}  
    //     return response()->json([
    //         "message" => "Region created successfully",
    //         "content" =>  true
    //     ], 200);
    // }
   
}

