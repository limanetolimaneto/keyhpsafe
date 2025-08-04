<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Occurrence;
use Illuminate\Database\QueryException;
use App\Http\Controllers\UsersController as userStatic;
use App\Models\PreOccurrence;
use App\Models\User;
use App\Models\Category;
use App\Models\Incident;
use App\Models\Entity;

use Intervention\Image\ImageManager;
use Intervention\Image\Drivers\Gd\Driver;

use Illuminate\Support\Facades\Storage;

use Carbon\Carbon;

class OccurrencesController extends Controller
{
    public function store(Request $request){
        // // == VALIDACOES ==
            try{
                $data = json_decode($request->input('data'),true);
                $incident_id = $data['incident'];
                    if($incident_id==""){
                        return response()->json([
                            'message' => 'Error  validating occurrence:',
                            'content' => 'Please choose a valid incident'
                        ], 400);
                    }else{
                        $category_id = Incident::on('tenant')->where('id',$incident_id)->first()->category_id;
                    }
                $pre_occurrence_id = null;
                if($data['pre_occurrence_id']!==""){
                    $pre_occurrence_id = intval($data['pre_occurrence_id']);
                }    
                $date = $data['date'];
                $time = $data['time'];
                $location = $data['location'];
                $landmark = $data['landmark'];
                $notes = $data['notes'];
                $extranotes = $data['extranotes'];
                $description = $data['description'];
                $zone = null;
                if($data['zone']!==""){
                    $zone = json_encode([$data['zone']]);
                }
                $entity_case = $data['entity'];
                $victim = $data['victim'];
                $injured = $data['injured'];
                $deceased = $data['deceased'];
                $offender = $data['offender'];
            } catch (\Throwable $th) {
                \Log::error('Error validating occurrence : ' . $th->getMessage());
                return response()->json([
                    'message' => 'Error  validating occurrence:',
                    'content' => $th->getMessage()
                ], 400);
            }
        // // == VALIDACOES ==
        // == SALVANDO ==
            try {
                // == SALVA A OCORRENCIA ==
                    Occurrence::on('tenant')->create([
                        'user_id' => $request->user()->id,
                        'region_id' => $request->user()->default_region,
                        'pre_occurrence_id' => $pre_occurrence_id,
                        'category_id' =>  $category_id,
                        'incident_id' =>  $incident_id,
                        'date' => $date,
                        'incident_time' => $time,
                        'location' => $location,
                        'landmark' => $landmark?? null,
                        'description' => $description,
                        'notes' => $notes?? null,
                        'extra_notes' => $extranotes?? null,
                        'zone' => $zone,
                        'entity_case' => $entity_case?? null,
                        'victim' => $victim,
                        'injured' => $injured,
                        'deceased' => $deceased,
                        'offender' => $offender,
                    ]);
                // == SALVA A MEDIA
                    $lastOcc = Occurrence::on('tenant')->latest()->first()->id;
                    $resp = gettype($request->file('media'));
                    $names = [];
                    if($resp=='array'){
                        foreach ($request->file('media') as $key => $value) {
                            $manager = new ImageManager(new Driver());
                            $image = $manager->read($value->getRealPath())->resize(300, 200)->toWebp(quality: 75);
                            $fileImgName = 'public/'.$request->db_name.'/occurrence/'.$lastOcc.'_'.$key.'.webp';
                            Storage::put( $fileImgName ,$image->toString());
                            $names [] = $lastOcc.'_'.$key.'.webp';
                        }
                        Occurrence::on('tenant')->where('id', $lastOcc)->update(['media' => $names]);
                    }
                // == ATUALIZA A PRE OCORRENCIA CASO HAJA IMPORTACAO
                    if($pre_occurrence_id){
                        PreOccurrence::on('tenant')->where('id',$pre_occurrence_id)
                                                    ->update([
                                                        'status' => 'imported',
                                                        'occurrence_id' => $lastOcc
                                                    ]);
                    }
                // == SALVA A PARTICIPACAO DA ENTIDADE DE CASO SE EXISTIR
                    if($entity_case){
                        foreach ($entity_case as $case) {
                            $query = Entity::on('tenant')->where('id', $case['id']);

                            if ($case['participation'] == 1) {
                                $query->increment('offender_occurrences');
                            } elseif ($case['participation'] == 2) {
                                $query->increment('victim_occurrences');
                            } elseif ($case['participation'] == 3) {
                                $query->increment('just_occurrences');
                            }
                        }
                    }
                $userResp = userStatic::getUserDefault($request->user()->id);
                return response()->json([
                    "message" => "Occurrence created successfully",
                    "content" =>  'The Occurrence was created',
                    'user' =>  $userResp,
                    'resp' => $entity_case
                ], 200);
            }catch (\Throwable $th) {
                \Log::error('Error creating occurrence: ' . $th->getMessage());
                return response()->json([
                    'message' => 'Error creating occurrence:',
                    'content' => $th->getMessage()
                ], 500);
            }
        // == SALVANDO ==
        
    }

    public function filter(Request $request){
        // == VALIDACOES ==
            try{
                $query = Occurrence::query();

                $from = $request->input('filter.from');
                $to = $request->input('filter.to');
                $timefrom = $request->input('filter.timefrom');
                $timeto = $request->input('filter.timeto');
                if($from) {$query->whereDate('date', '>=', Carbon::parse($from));}
                if($to) {$query->whereDate('date', '<=', Carbon::parse($to));}
                if($timefrom) {$query->whereTime('incident_time', '>=', Carbon::parse($timefrom));}
                if($timeto) {$query->whereTime('incident_time', '<=', Carbon::parse($timeto));}

                $location = $request->input('filter.location');
                if ($location) {$query->where('location', 'LIKE', '%' . $location . '%');}

                $media = $request->input('filter.media');
                if ($media === 'with') {$query->whereJsonLength('media', '>', 0);}
                if ($media === 'without'){$query->where(function ($q) {
                                                $q->whereJsonLength('media', '=', 0)
                                                ->orWhereNull('media');
                                            });
                                        }

                $inc = $request->input('filter.inc');
                $cat = $request->input('filter.cat');
                    if($inc!== '0'){
                        $query->where('incident_id',$inc);
                    }else if($inc=='0' && $cat!=='0'){
                        $query->where('category_id',$cat);
                    }                                        

                $inv = $request->input('filter.involved');
                    $vic = $request->input('filter.victim');
                    $off = $request->input('filter.offender');
                    $inj = $request->input('filter.injured');
                    $dec = $request->input('filter.deceased');
                    if($inv!=='all'){
                        if($vic!=='*')$query->where('victim',$vic);
                        if($off!=='*')$query->where('offender',$off);
                        if($inj!=='*')$query->where('injured',$inj);
                        if($dec!=='*')$query->where('deceased',$dec);
                    }                
                $entity = $request->input('filter.ent');
                if($entity!=='0'){
                    $query->whereJsonContains('entity_case', ['id' => (int) $entity]);
                } 

                $userEmail = $request->input('filter.username');
                
                if($userEmail!=='' && $userEmail!==null){
                    $userId = User::on('tenant')->where('email',$userEmail)->first()->id;
                    $query->where('user_id',$userId);
                } 
                
                $resp = $query->where('region_id',$request->user()->default_region)->with('user')->get();
            } catch (\Throwable $th) {
                \Log::error('Error validating occurrence : ' . $th->getMessage());
                return response()->json([
                    'message' => 'Error  validating occurrence:',
                    'content' => $th->getMessage()
                ], 400);
            }
        // == VALIDACOES ==
            try {
                $userResp = userStatic::getUserDefault($request->user()->id);
                return response()->json([
                    "message" => "Occurrence listed successfully",
                    "content" =>  $resp,
                    'user' =>  $userResp
                ], 200);
            }catch (\Throwable $th) {
                \Log::error('Error listing occurrence: ' . $th->getMessage());
                return response()->json([
                    'message' => 'Error listing occurrence:',
                    'content' => $th->getMessage()
                ], 500);
            }
    }
}
