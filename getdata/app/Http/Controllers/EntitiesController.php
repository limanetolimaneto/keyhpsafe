<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Entity;
use App\Models\User;
use App\Models\Region;
use App\Http\Controllers\UsersController as userStatic;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;
use Illuminate\Database\QueryException;

use Intervention\Image\ImageManager;
use Intervention\Image\Drivers\Gd\Driver;

use Illuminate\Support\Facades\Storage;

use App\Http\Controllers\Controller as CNT;

class EntitiesController extends Controller
{
    public function index(Request $request){
        // == > SERAO LISTADOS APENAS AS ENTIDADES DE CASO RELACIONADAS AS REGIOES EM QUE O USUARIO ESTA RELACIONADO ==
        // == > PK regions.id -> FK entities.regions_ids -> FK users.regions_ids 
        // == VALIDACOES ==
            $userRegionIds = $request->user()->regions_ids;
            $entities = Entity::on('tenant')
                ->where(function($query) use ($userRegionIds) {
                    foreach ($userRegionIds as $regionId) {
                        $query->orWhereJsonContains('regions_ids', $regionId);
                    }
                })
                ->with('type')
                ->with('group')
                ->orderBy('id')
                ->get();
        
            // Exemplo de uso no loop
            foreach ($entities as $entity) {
                // Não existe um campo "region_names" no banco, mas o Laravel intercepta isso
                // e executa o método getRegionNamesAttribute() no Model Entity.
                $regionNames = $entity->region_names;
            }
            

        // == VALIDACOES ==

        // == RETORNO ==
            try {
                $userResp = userStatic::getUserDefault($request->user()->id);
                return response()->json([
                    "message" => "Entities Listed",
                    "content" => $entities,
                    "user" => $userResp
                ], 200);
            } catch (\Throwable $th) {
                    \Log::error('Error listing entities: ' . $th->getMessage());
                    return response()->json([
                        'message' => 'Error listing entities:',
                        'content' => $th->getMessage()
                    ], 500);
            }
        // == RETORNO ==
    }

    public function store(Request $request){
        // == VALIDACOES ==
            try{
                $entity = json_decode($request->input('entity'), true);
                // == VERIFICA SE:
                // == 1. A STRING name FOI RECEBIDA 
                    if($entity['name'] ==''){
                        return response()->json([
                            'message' => 'The field name is invalid',
                            'content' => 'Please type the entity name',
                        ],200);
                    }
                // == 2. O VALOR DE display => 'code' (NESTE CASO A STRING code E REQUERIDA) 
                    if(($entity['display'] == 'code' || $entity['display'] == 'both') && $entity['code'] == ''){
                        return response()->json([
                            'message' => 'You cannot set display as CODE whithout a valid code',
                            'content' => 'Please type the code or select display = NAME',
                        ],200);
                    }
                // == 3. O VALOR DE public_exposure_evidence_file => NAO NULO (NESTE CASO A STRING public_exposure_evidence_txt E REQUERIDA)
                    $evidenceTxt = $entity['public_exposure_evidence_txt'];
                    $evidenceFile = $entity['public_exposure_evidence_file'];
                    if($evidenceFile !== '' && $evidenceTxt == ''){
                        return response()->json([
                            'message' => 'You cannot save evidence file whithout a description',
                            'content' => 'Please, type an evidence description',
                        ],200);
                    }
            } catch (\Throwable $th) {
                \Log::error('Error validating entity : ' . $th->getMessage());
                return response()->json([
                    'message' => 'Error validating entity :',
                    'content' => $th->getMessage()
                ], 400);
            }
        // == VALIDACOES ==
        // == SALVANDO ==
            try {
                // == SALVA O NOVO GRUPO ==
                    $groupId = $entity['group_id'] == 0 ? null : $entity['group_id'];
                    $code = $entity['code'] == '' ? null : $entity['code'];
                    $entity = Entity::create([
                        'user_id' => $request->user()->id,
                        'regions_ids' => [$request->user()->default_region],    // categoryId: Nao e chave estrangeira - Nao possui dependencias
                        'entities_group_id' => $groupId,
                        'entities_type_id' => $entity['type_id'],
                        'name' => $entity['name'],
                        'description' => $entity['description'] ?? null,
                        'notes' => $entity['notes'] ?? null,
                        'display' => $entity['display'],
                        'code' => $code,
                    ]);   
                    $lastEntity = Entity::on('tenant')->latest()->first();
                // == SALVA A IMAGEM DA ENTIDADE SE EXISTIR ==
                    $fileImg = $request->file('img_obj');
                    if($fileImg){
                        $manager = new ImageManager(new Driver());
                        $image = $manager->read($fileImg->getRealPath())->resize(300, 200)->toWebp(quality: 75);
                        $fileImgName = 'public/'.$request->db_name.'/entity/'.$lastEntity->id.'_img_'.'.webp';
                        Storage::put( $fileImgName ,$image->toString());
                        Entity::on('tenant')->where('id',$lastEntity->id)->update(['img' => $lastEntity->id.'_img_'.'.webp']);
                    }
                // // == SALVA A IMAGEM DA EVIDENCIA PUBLIC SE EXISTIR
                    $fileEvidence = $request->file('public_exposure_evidence_file_obj');
                    if($fileEvidence){
                        $manager = new ImageManager(new Driver());
                        $image = $manager->read($fileEvidence->getRealPath())->resize(300, 200)->toWebp(quality: 75);
                        $fileEvidenceName = 'public/'.$request->db_name.'/entity/'.$lastEntity->id.'_evdc_'.'.webp';
                        Storage::put( $fileEvidenceName ,$image->toString());
                        Entity::on('tenant')
                            ->where('id',$lastEntity->id)
                            ->update([
                                'evdc' => $lastEntity->id.'_evdc_'.'.webp',
                                'public_exposure_evidence' => $evidenceTxt
                            ]);
                    }
                // == RETORNA O JSON AO FRONT END ==
                $userResp = userStatic::getUserDefault($request->user()->id);
                return response()->json([
                    "message" => "Entity created successfully",
                    "content" =>  'The entity '.$entity['name'].' was created',
                    'user' => $userResp,
                ], 200);
        
            }catch (QueryException $e) {
                if ($e->errorInfo[1] == 1062) {
                    // MySQL error code 1062 = Duplicate entry
                    return response()->json([
                        'message' => 'Error creating entity:',
                        'content' => 'The provided code is already in use. Please choose a different one' 
                    ], 500);
                }
            }catch (\Throwable $th) {
                \Log::error('Error creating entity: ' . $th->getMessage());
                return response()->json([
                    'message' => 'Error creating entity:',
                    'content' => $th->getMessage()
                ], 500);
            }
        // == SALVANDO ==
        
    }

    public function update(Request $request , $id){
        // == VALIDACOES ==
            try {
                $entity = json_decode($request->get('entity'), true);
                    // == VALIDA NAME ==
                    if(!is_string($entity['name']) || strlen($entity['name']) == 0 || is_null($entity['name'])){
                        return response()->json([
                            'message' => 'Validatig name field error',
                            'content' => 'The name field is required'
                        ]);
                    }
                    $name = $entity['name'];
                    // == VALIDA DISPLAY/CODE ==
                    if($entity['display'] == 'code' && (strlen($entity['code'])==0 || is_null($entity['code']))){
                        return response()->json([
                            'message' => 'Validatig code field error',
                            'content' => 'If you set display as code, the code field is required'
                        ]);
                    }
                    // == VALIDA REGIONS ==
                    $regions_ids = [];
                    if(count($entity['regions'])==0){
                        return response()->json([
                            'message' => 'Error Validating Regions',
                            'content' => 'Your entity case must be linked to at least one Region'
                        ]);
                    }else{
                        $regions_ids = array_column($entity['regions'],'id');
                    }
                    // == VALIDA IMAGENS ==
                    $img_obj = $request->file('img_obj');
                    $evdc_obj = $request->file('evdc_obj');
                    if(!is_null($evdc_obj) && strlen($entity['public_exposure_evidence_txt'])==0){
                        return response()->json([
                            'message' => 'Error Validating public evidence',
                            'content' => 'The attached image needs a description'
                        ]);
                    }
            } catch (\Throwable $th) {
                \Log::error('Error validating entity case: ' . $th->getMessage());
                return response()->json([
                    'message' => 'Error validating entity case:',
                    'content' => $th->getMessage()
                ], 200);
            }
        // == VALIDACOES ==
        // == SALVANDO ==
            try {
                Entity::on('tenant')->where('id',$id)->update([
                    'name' => $entity['name'],
                    'description' => $entity['description']?? null,
                    'display' => $entity['display'],
                    'entities_type_id' => IntVal($entity['type']),
                    'notes' => $entity['notes']?? null,
                    'regions_ids' => $regions_ids,
                ]);   
                if($entity['display']=='code' || $entity['display']=='both'){Entity::on('tenant')->where('id',$id)->update(['code' => $entity['code']]);}
                if($entity['display']=='name'){Entity::on('tenant')->where('id',$id)->update(['code' => null]);}
                if($entity['group'] !== "" && !is_null($entity['group'])){Entity::on('tenant')->where('id',$id)->update(['entities_group_id' => IntVal($entity['group'])]);}
                if($entity['group'] !== "" && !is_null($entity['group'])){Entity::on('tenant')->where('id',$id)->update(['entities_group_id' => null]);}
                // ATUALIZA A IMAGEM CASO ENVIADA ==
                // == SALVA A IMAGEM DA ENTIDADE SE EXISTIR ==
                    if($img_obj){
                        $manager = new ImageManager(new Driver());
                        $image = $manager->read($img_obj->getRealPath())->resize(300, 200)->toWebp(quality: 75);
                        $fileImgName = 'public/'.$request->db_name.'/entity/'.$entity['id'].'_img_'.str_replace(' ', '', $entity['name']).'.webp';
                        Storage::put( $fileImgName ,$image->toString());
                        Entity::on('tenant')->where('id',$entity['id'])->update(['img' => $img_obj->getClientOriginalName()]);
                    }
                // == SALVA A IMAGEM DA EVIDENCIA PUBLICA SE EXISTIR ==
                    if($evdc_obj){
                        $manager = new ImageManager(new Driver());
                        $image = $manager->read($evdc_obj->getRealPath())->resize(300, 200)->toWebp(quality: 75);
                        $fileImgName = 'public/'.$request->db_name.'/entity/'.$entity['id'].'_evidence_'.str_replace(' ', '', $entity['name']).'.webp';
                        Storage::put( $fileImgName ,$image->toString());
                        Entity::on('tenant')->where('id',$entity['id'])->update(['public_exposure_evidence' => [$entity['public_exposure_evidence_txt'],$evdc_obj->getClientOriginalName()]]);
                    }
                $userResp = userStatic::getUserDefault($request->user()->id);
                return response()->json([
                    'message' => 'Entity Case Updated Successfully',
                    'content' => 'The entity case '.$name.' was updated',
                    'user' => $userResp,
                ], 200);
        
            } catch (\Throwable $th) {
                \Log::error('Error updating entity: ' . $th->getMessage());
                return response()->json([
                    'message' => 'Error updating entity:',
                    'content' => $th->getMessage()
                ], 500);
            }
        // == SALVANDO ==
    }




}
