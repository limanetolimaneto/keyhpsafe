<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\EntityGroup as Group;
use App\Models\User;
use App\Models\Region;
use App\Http\Controllers\UsersController as userStatic;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

use Intervention\Image\ImageManager;
use Intervention\Image\Drivers\Gd\Driver;

use Illuminate\Support\Facades\Storage;


class EntityGroupsController extends Controller
{
    public function index(Request $request){
        // == > SERAO LISTADOS APENAS OS GRUPOS DE ENTIDADES RELACIONADOS AS REGIOES EM QUE O USUARIO ESTA RELACIONADO ==
        // == > PK regions.id -> FK entities_group.regions_ids -> FK users.regions_ids 
        // == VALIDACOES ==
            $userRegionIds = $request->user()->regions_ids;
            $groups = Group::on('tenant')
                ->where(function($query) use ($userRegionIds) {
                    foreach ($userRegionIds as $regionId) {
                        $query->orWhereJsonContains('regions_ids', $regionId);
                    }
                })
                ->orderBy('id')
                ->get();
        
            // Exemplo de uso no loop
            foreach ($groups as $group) {
                $regionNames = $group->region_names;
            }
        // == VALIDACOES ==

        // == RETORNO ==
            try {
                $userResp = userStatic::getUserDefault($request->user()->id);
                return response()->json([
                    "message" => "Entity Groups Listed",
                    "content" => $groups,
                    "user" => $userResp
                ], 200);
            } catch (\Throwable $th) {
                    \Log::error('Error listing entity groups: ' . $th->getMessage());
                    return response()->json([
                        'message' => 'Error listing entity groups:',
                        'content' => $th->getMessage()
                    ], 500);
            }
        // == RETORNO ==
    }

    public function store(Request $request){
        // // == VALIDACOES ==
            try{
                $group = json_decode($request->input('group'), true);
                // == VERIFICA SE:
                // == 1. A STRING name FOI RECEBIDA 
                    if($group['name'] ==''){
                        return response()->json([
                            'message' => 'The field name is invalid',
                            'content' => 'Please type the group name',
                        ],200);
                    }
                // == 2. VERIFICA O DISPLAY 1.name - 2.code - both 
                    $cod = null;
                    if(($group['display'] == "code" || $group["display"] == "both") && $group['code'] == ""){
                        return response()->json([
                            'message' => 'You cannot set display as CODE/BOTH whithout a valid code',
                            'content' => 'Please type the code or select display = NAME',
                        ],200);
                    }else if(($group['display'] == "code" || $group["display"] == "both") && $group['code'] !== ""){
                        $cod = $group["code"];
                    }
                // == 3. O VALOR DE public_exposure_evidence_file => NAO NULO (NESTE CASO A STRING public_exposure_evidence_txt E REQUERIDA)
                    $evidenceTxt = $group['public_exposure_evidence_txt'];
                    $evidenceFile = $group['public_exposure_evidence_file'];
                    if($evidenceFile !== '' && $evidenceTxt == ''){
                        return response()->json([
                            'message' => 'You cannot save evidence file whithout a description',
                            'content' => 'Please, type an evidence description',
                        ],200);
                    }
            } catch (\Throwable $th) {
                \Log::error('Error validating entity group: ' . $th->getMessage());
                return response()->json([
                    'message' => 'Error validating entity group:',
                    'content' => $th->getMessage()
                ], 400);
            }
        // // == VALIDACOES ==
        // == SALVANDO ==
            try {
                // == SALVA O NOVO GRUPO ==
                    $groupClass = Group::create([
                        'user_id' => $request->user()->id,
                        'regions_ids' => [$request->user()->default_region],    // categoryId: Nao e chave estrangeira - Nao possui dependencias
                        'name' => $group['name'],
                        'description' => $group['description']??null,
                        'notes' => $group['notes']??null,
                        'display' => $group['display'],
                        'code' => $cod,
                    ]);   
                    $lastGroup = Group::on('tenant')->latest()->first();
                // == SALVA A IMAGEM DO GRUPO SE EXISTIR ==
                    $fileImg = $request->file('img_obj');
                    if($fileImg){
                        $manager = new ImageManager(new Driver());
                        $image = $manager->read($fileImg->getRealPath())->resize(300, 200)->toWebp(quality: 75);
                        $fileImgName = 'public/'.$request->db_name.'/group/'.$lastGroup->id.'_img_'.'.webp';
                        Storage::put( $fileImgName ,$image->toString());
                        Group::on('tenant')->where('id',$lastGroup->id)->update(['img' => $lastGroup->id.'_img_'.'.webp']);
                    }
                // == SALVA A IMAGEM DA EVIDENCIA PUBLIC SE EXISTIR
                    $fileEvidence = $request->file('public_exposure_evidence_file_obj');
                    if($fileEvidence){
                        $manager = new ImageManager(new Driver());
                        $image = $manager->read($fileEvidence->getRealPath())->resize(300, 200)->toWebp(quality: 75);
                        $fileEvidenceName = 'public/'.$request->db_name.'/group/'.$lastGroup->id.'_evdc_'.'.webp';
                        Storage::put( $fileEvidenceName ,$image->toString());
                        Group::on('tenant')->where('id',$lastGroup->id)->update([
                            'evdc' => $lastGroup->id.'_evdc_'.'.webp',
                            'public_exposure_evidence' => $evidenceTxt
                        ]);
                    }
                // == RETORNA O JSON AO FRONT END ==
                $userResp = userStatic::getUserDefault($request->user()->id);
                return response()->json([
                    "message" => "Region created successfully",
                    "content" =>  'The entity type '.$group['name'].' was created',
                    'user' => $userResp,
                    // 'resp' => $fileImg 
                ], 200);
        
            } catch (\Throwable $th) {
                \Log::error('Error creating entity group: ' . $th->getMessage());
                return response()->json([
                    'message' => 'Error creating entity group:',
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
                Group::on('tenant')->where('id',$id)->update([
                    'name' => $entity['name'],
                    'description' => $entity['description']?? null,
                    'display' => $entity['display'],
                    'notes' => $entity['notes']?? null,
                    'regions_ids' => $regions_ids,
                ]);   
                if($entity['display']=='code' || $entity['display']=='both'){Group::on('tenant')->where('id',$id)->update(['code' => $entity['code']]);}
                if($entity['display']=='name'){Group::on('tenant')->where('id',$id)->update(['code' => null]);}
                // ATUALIZA A IMAGEM CASO ENVIADA ==
                // == SALVA A IMAGEM DA ENTIDADE SE EXISTIR ==
                    if($img_obj){
                        $manager = new ImageManager(new Driver());
                        $image = $manager->read($img_obj->getRealPath())->resize(300, 200)->toWebp(quality: 75);
                        $fileImgName = 'public/'.$request->db_name.'/group/'.$entity['id'].'_img_'.str_replace(' ', '', $entity['name']).'.webp';
                        Storage::put( $fileImgName ,$image->toString());
                        Group::on('tenant')->where('id',$entity['id'])->update(['img' => $img_obj->getClientOriginalName()]);
                    }
                // == SALVA A IMAGEM DA EVIDENCIA PUBLICA SE EXISTIR ==
                    if($evdc_obj){
                        $manager = new ImageManager(new Driver());
                        $image = $manager->read($evdc_obj->getRealPath())->resize(300, 200)->toWebp(quality: 75);
                        $fileImgName = 'public/'.$request->db_name.'/group/'.$entity['id'].'_evidence_'.str_replace(' ', '', $entity['name']).'.webp';
                        Storage::put( $fileImgName ,$image->toString());
                        Group::on('tenant')->where('id',$entity['id'])->update(['public_exposure_evidence' => [$entity['public_exposure_evidence_txt'],$evdc_obj->getClientOriginalName()]]);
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
