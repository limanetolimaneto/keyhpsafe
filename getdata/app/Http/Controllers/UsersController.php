<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Hash;
use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Region;
use App\Models\Level;
use App\Mail\UserVerificationMail;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;


class UsersController extends Controller
{
    public function index(Request $request)
    {
            try {
                $users = User::on('tenant')->orderBy('id', 'asc')->with('level')->whereHas('level')->get()->append('additional_regions');
                $user = $this::getUserDefault($request->user()->id);
                return response()->json([
                    'message' => 'Users listed successfully.',
                    'content' => $users,
                    'user' => $user
                ], 200);
            } catch (\Throwable $th) {
                \Log::error('Error listing users: ' . $th->getMessage());
                return response()->json([
                    'message' => 'An internal server error occurred.',
                    'content' => $th->getMessage()
                ], 500);
            }
    }

    public function filter(Request $request)
    {
        $query = User::query();                            // Começa com a query base
        foreach ($request->all() as $campo => $valor) {    // Para cada parâmetro enviado na query string, aplica o filtro
            if (Schema::hasColumn('users', $campo)) {
                $query->where($campo, $valor);
            }
        }
        $resp = $query->get();
        if ($resp->isEmpty()) {
            return response()->json(['message' => 'Nenhum usuário encontrado'], 404);
        }
        $userResp = $this::getUserDefault($request->user()->id);
        return response()->json([
            'message'=> 'Users filtered successfully',
            'content'=> $resp,
            'user'=> $userResp
        ]);
    }

    public function store(Request $request)
    {
        // verificar se o email ja existe no banco getdata_main como usuario nativo 
        $checkUserGetdata_main = DB::connection('mysql')
                                ->table('map')
                                ->where('email',$request->email)
                                ->where('ownership','native')
                                ->get('id');
        // caso o email do usuario ja exista no banco getdata_main como nativo retorna resposta ao frontend
        if(isset($checkUserGetdata_main[0])){
            return response()->json([
                'message' => 'The user email '.$newUser->email.' is already registered',
                'content' => 'You can still add this user as visitor',
            ],400);
        }else{
            try {
                $useMap =DB::connection('mysql')
                    ->table('map')
                    ->insert([
                        'email' => $request->email,
                        'project' => $request->project,
                        'dbname' => $request->db_name,
                        'ownership' => $request->ownership,
                    ]);
                $user = User::on('tenant')->create([
                    'default_region' => intVal($request->default_region, 0),
                    'regions_ids' => $request->regions_ids,
                    'level_id' => $request->level_id,
                    'name' => $request->name,
                    'email' => $request->email,
                    'password' => Hash::make($request->password),
                    'status' => $request->status,
                    'project' => $request->project,
                    'ownership' => $request->ownership,
                    'db_name' => $request->db_name,
                ]);
                $newUser = User::on('tenant')->latest('id')->first();
                $userData = $this::getUserDefault($newUser->id);
                $verificationLink = url('http://getdata.local/verify-user/'.$request->email);
                Mail::to($request->email)->send(new UserVerificationMail($userData->name, 
                                                                        $verificationLink, 
                                                                        $userData->id, 
                                                                        $userData->email, 
                                                                        $userData->level->name,
                                                                        $userData->project,
                                                                        $userData->region->name,
                                                                    ));
                $userResp = $this::getUserDefault($request->user()->id);
                return response()->json([
                    'message' => 'User created and verification email sent',
                    'content' => 'The user <b>'.$newUser->name.'</b> was created as inactive user',
                    'user' => $userResp1
                ],200); 
            } catch (\Throwable $th) {
                \Log::error('Create user error: ' . $th->getMessage()); 
                return response()->json(['message' => 'An internal server error occurred'], 500);
            }
        }
    }

    public function page(Request $request){
        return view("page");
    }

    public function update(Request $request, $id){
        $user = User::on('tenant')->find($id);
        $name = $request->name;
        $validated = $request->validate([
            'default_region' => 'nullable|integer',
            'regions_ids' => 'nullable|array',
            'level_id' => 'nullable|integer',
            'name' => 'nullable|string',
            'email' => 'nullable|email',
            'status' => 'nullable|boolean',
            'project' => 'nullable|string',
            'ownership' => 'nullable|string',
            'db_name' => 'nullable|string',
        ]);
        $fieldsToUpdate = array_filter($validated, function ($value) {
            return !is_null($value);
        });
        try {
            $user->update($fieldsToUpdate);
            $userResp = $this::getUserDefault($request->user()->id);
            return response()->json([
                'message' => 'Levels listed successfully.',
                'content' => $name,
                'user' => $userResp,
            ], 200);
        } catch (\Throwable $th) {
            \Log::error('Updating level error: ' . $th->getMessage());
            return response()->json([
                'message' => 'Internal server error',
                'content' => $th->getMessage()
            ], 500);
        }
    }

    public function activate(Request $request, $id){
        $user = $request->user();
        $user->default_region = $id;
        $user->save();
        $default_region = $id;
        $region = Region::on('tenant')->where('id', $id)->get();
        $userResp = $this::getUserDefault($request->user()->id);
        return response()->json([
            'message' => 'Region Activated Successfully!',
            'content' => [$default_region,$region],
            'user' => $userResp
        ,200]);
    }

    public static function getUserDefault($id)
    {
        return User::on('tenant')
            ->where('id', $id)
            ->with('region')
            ->with(['level:id,name,access'])
            ->first()
            ->append('additional_regions');
    }

    // public static function delRegionUser($idFilter, $regionId) // params=> string: 'all' ou int: id do usuario
    // {
    //     if($idFilter==='all'){
    //         $users = User::on('tenant')->pluck('id'); // Retorna apenas os IDs
    //         foreach($users as $userId){
    //             $user = User::on('tenant')->where('id', $userId)->first(['regions_ids']);
    //             $regions_Ids = json_decode($user, true);  // Decodifica o JSON em array              
    //             $newArray = array_values(array_diff($regions_Ids['regions_ids'], [$regionId]));  // Remove o regionId desejado
    //             $user->on('tenant')->update(['regions_ids' => json_encode($newArray)]);     // Atualiza o campo regions_ids
    //         }
    //         return true;
    //     }else{
    //         $user = User::on('tenant')->where('id', $idFilter)->first(['regions_ids']);
    //         if ($user) {
    //             $regionArray = json_decode($user, true);    // Decodifica o JSON em array
    //             $updatedArray = array_values(array_diff($regionArray['regions_ids'], [$regionId]));     // Remove o regionId desejado
    //             $user->on('tenant')->update(['regions_ids' => json_encode($updatedArray)]);    // Atualiza o campo regions_ids
    //             return true;
    //         }
    //         return false;
    //     }
        
    // }

    public function delete(Request $request, $id){
        // == RECUPERA O USUARIO PELO ID ENVIADO ==

        // Verifica se o usuario existe no banco do projeto
            $user = User::on('tenant')->find($id);
            $name = $user->name;
            $email = $user->email;
            if (!$user) {
                return response()->json(['message' => 'User not found'], 404);
            }
        // Verifica se o usuario e Admin
            if($id==1){
                return response()->json([
                    'message' => 'This user cannot be deleted',
                    'content' => 'ADMIN USER.'
                ], 400); 
            }
        // verifica se o usuario existe no banco de dados principal = getdata_main
            $user_main = DB::connection('mysql')
                                            ->table('map')
                                            ->where('email',$email)
                                            ->get();
            if(!$user_main){
                return response()->json([
                    'message' => 'Error deleting user',
                    'content' => 'There is no record of this email in the main database.',
                ], 400);     
            }
        // Verifica se há movimentacoes = ocorrencias..

        try {
            // Deleta o usuario no banco de dados do projeto
                // $user->delete();
            // Deleta o usuario no banco getdata_main
                // $user_main = DB::connection('mysql')
                //                                 ->table('map')
                //                                 ->where('email',$email)
                //                                 ->delete();
            // Recupera a lista atual dos usuarios cadastrados
                $userList = User::on('tenant')->get();
            // Recupera o usuario logado
                $userResp = $this::getUserDefault($request->user()->id);
            // Retorna o JSON ao frontend
                return response()->json([
                    'message' => 'Region deleted successfully',
                    'content' => [$userList, $name],
                    'user' => $userResp,
                    'resp' => $user_main
                ], 200);
        } catch (\Throwable $th) {
            \Log::error('Deleting region error: ' . $th->getMessage()); 
            return response()->json(['message' => 'An internal server error occurred'], 500);
        }

    }

   

    
}
