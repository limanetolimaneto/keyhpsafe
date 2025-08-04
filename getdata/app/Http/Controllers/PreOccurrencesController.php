<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Database\QueryException;
use App\Http\Controllers\UsersController as userStatic;
use App\Models\PreOccurrence;
use App\Models\User;

use Intervention\Image\ImageManager;
use Intervention\Image\Drivers\Gd\Driver;

use Illuminate\Support\Facades\Storage;

use Carbon\Carbon;


class PreOccurrencesController extends Controller
{

    public function index(Request $request){
            try{
                $pre = PreOccurrence::on('tenant')->get();
                $userResp = userStatic::getUserDefault($request->user()->id);
                return response()->json([
                    "message" => "Pre-occurrence listed successfully",
                    "content" =>  $pre,
                    'user' =>  $userResp,
                ], 200);
            }catch (\Throwable $th) {
                \Log::error('Error listing pre occurrence: ' . $th->getMessage());
                return response()->json([
                    'message' => 'Error listing pre occurrence:',
                    'content' => $th->getMessage()
                ], 500);
            }
    }

    public function store(Request $request){
        // // == VALIDACOES ==
            try{
                $data = json_decode($request->input('data'),true);
                $date = $data['date'];
                $time = $data['time'];
                $location = $data['location'];
                $landmark = $data['landmark'];
                $description = $data['description'];
            } catch (\Throwable $th) {
                \Log::error('Error validating pre occurrence : ' . $th->getMessage());
                return response()->json([
                    'message' => 'Error  validating pre occurrence:',
                    'content' => $th->getMessage()
                ], 400);
            }
        // // == VALIDACOES ==
        // == SALVANDO ==
            try {
                // == SALVA A PRE OCORRENCIA ==
                    PreOccurrence::on('tenant')->create([
                        'user_id' => $request->user()->id,
                        'region_id' => $request->user()->default_region,
                        'location' => $location?? null,
                        'landmark' => $landmark?? null,
                        'description' => $description?? null,
                        'date' => $date?? null,
                        'time' => $time?? null,
                        'status' => 'pending',
                    ]);
                // == SALVA A PRE OCORRENCIA ==
                // == CASO HAVA MEDIA
                // == 1. COMPOE O NOME COM O ID DA PREOCORRENCIA
                // == 2. SALVA A MEDIA NO SERVIDOR
                // == 3. ATUALIZA A TABELA PREOCORRENCIA COM O NOME 
                    $lastPre = PreOccurrence::on('tenant')->latest()->first()->id;
                    $resp = gettype($request->file('media'));
                    $names = [];
                    if($resp=='array'){
                        foreach ($request->file('media') as $key => $value) {
                            $manager = new ImageManager(new Driver());
                            $image = $manager->read($value->getRealPath())->resize(300, 200)->toWebp(quality: 75);
                            $fileImgName = 'public/'.$request->db_name.'/preoccurrence/'.$lastPre.'_'.$key.'.webp';
                            Storage::put( $fileImgName ,$image->toString());
                            $names [] = $lastPre.'_'.$key.'.webp';
                        }
                        PreOccurrence::on('tenant')->where('id', $lastPre)->update(['media' => $names]);
                    }
                $userResp = userStatic::getUserDefault($request->user()->id);
                return response()->json([
                    "message" => "Pre-occurrence created successfully",
                    "content" =>  'The pre-occurrence was created',
                    'user' =>  $userResp,
                ], 200);
            }catch (\Throwable $th) {
                \Log::error('Error creating pre occurrence: ' . $th->getMessage());
                return response()->json([
                    'message' => 'Error creating pre occurrence:',
                    'content' => $th->getMessage()
                ], 500);
            }
        // == SALVANDO ==
        
    }

    public function filter(Request $request){
        try {
            $query = PreOccurrence::query();
            // == The following variables are used to collect the parameters needed for the database queries"
                $from = $request->input('filter.from');
                $to = $request->input('filter.to');
                $status = $request->input('filter.status');
                $media = $request->input('filter.media');
                $user = $request->input('filter.username');

            // == Validate the parameters
                if($from){$query->whereDate('date', '>=', Carbon::parse($from));}
                if($to){$query->whereDate('date', '<=', Carbon::parse($to));}
                if($status && $status!== 'all'){
                    $query->where('status',$status);
                }
                if ($media === 'with') {
                    $query->whereNotNull('media')->whereRaw('JSON_LENGTH(media) > 0');
                }elseif ($media === 'without') {
                    $query->where(function($q) {
                        $q->whereNull('media')->orWhereRaw('JSON_LENGTH(media) = 0');
                    });
                }
                if($user){
                    $id = User::on('tenant')->where('email',$user)->first();
                    if($id){
                        $query->where('user_id',$id->id);               
                    }else{
                        $query->where('user_id',99999999999);               
                    }
                }
            // =================================================================== //     
                $userResp = userStatic::getUserDefault($request->user()->id);
                $result = $query->where('region_id',$userResp->default_region)->get();
                return response()->json([
                    'message' => 'List',
                    'content' => $result,
                    'resp' => $userResp
                ],200);
            // =================================================================== //     
        }catch (\Throwable $th) {
                \Log::error('Error creating pre occurrence: ' . $th->getMessage());
                return response()->json([
                    'message' => 'Error creating pre occurrence:',
                    'content' => $th->getMessage()
                ], 500);
            }
       
    }
}
