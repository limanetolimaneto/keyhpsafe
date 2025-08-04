<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Config;
use App\Models\Map;
use App\Http\Controllers\UsersController as userStatic;
use App\Mail\ConfirmError;
use Illuminate\Support\Facades\Mail;

class AuthController extends Controller
{
    public function map(Request $request)
    {
        try{
            $mapping = DB::connection('mysql')
                        ->table('map')
                        ->where('email', $request->email)
                        ->get(['dbname','project', 'ownership']);
            return response()->json([
                "message" => "Email requested successfully",
                "content" => $mapping
            ], 200);
        } catch (\Throwable $th) {
            \Log::error('Login error: ' . $th->getMessage()); // Loga o erro no Laravel
            return response()->json(['message' => 'An internal server error occurred'], 500);
        }
    }
   
    public function login(Request $request)
    {
        try{
            // 1. Busca o banco principal
                $dbName = $request->dbname;
            // 2. Cria dinamicamente a conexão do projeto
                config(['database.connections.tenant.database' => $dbName]);
            // 3. Criar um novo model com conexão alterada
                $userModel = new \App\Models\User();
                $userModel->setConnectionNameDynamic($dbName);
            // 4. Buscar o usuário manualmente
                $user = $userModel->where('email', $request->email)->with('region')->with(['level'])->first();
                    if (!$user || !Hash::check($request->password, $user->password)) {
                        return response()->json(['message' => 'Credenciais inválidas.'], 401);
                    }
                // 4.1 Incluindo as regiões adicionais no resultado
                    // 4. Incluir regiões adicionais
                    $user->append('additional_regions');
            // 5. Autenticar com Sanctum
                Auth::setUser($user);
            // 6. Retornar token
                $token = $user->createToken('token-name')->plainTextToken;
            return response()->json([
                "message" => "Token created successfully",
                "content" => ["token" => $token, "user" => $user],
                // "con" => $con
            ], 201);
        } catch (\Throwable $th) {
            \Log::error('Login error: ' . $th->getMessage()); // Loga o erro no Laravel
            return response()->json(['message' => 'An internal server error occurred....'], 500);
        }
    }

    public function page(Request $request)
    {
        return response()->json([
            'nome' => $request->nome
        ]);
    }

    public function unlock(Request $request){
        
    }
    public function verifyUser(Request $request){
        $confirm = true;
        $email = $request->url;
        $dbName = DB::connection('mysql')
                                        ->table('map')
                                        ->where('email',$email)
                                        ->where('ownership','native')
                                        ->get('dbname')->first();
        if(isset($dbName)){
            $userModel = new \App\Models\User();
            $userModel->setConnectionNameDynamic($dbName->dbname);
            $userData = $userModel->where('email',$request->url)->with('region')->with('level')->first();
            return view('emails.user_verification', [
                                                'confirm' => $confirm, 
                                                'email' => $email, 
                                                'id' => $userData->id, 
                                                'name' => $userData->name,
                                                'level' => $userData->level->name,
                                                'project' => $userData->project,
                                                'region' => $userData->region->name,
                                                'dbname' => $userData->db_name,
                                            ]);
        }else{
            return response()->json([
                'message' => 'There is no mapping in the database for '.$email,
                'content' => 'Please contact the database administrator',
            ],200);
        }

        

        


        // return view('emails.user_verification', ['confirm' => $confirm, 'email' => $email, 'id' => $id ]);
    }
    public function confirmUser(Request $request){
        $name = $request->name;
        $email = $request->email;
        $password = $request->password;
        $dbname = $request->dbname;
        $project = $request->project;
            try {
                $userModel = new \App\Models\User();
                $userModel->setConnectionNameDynamic($dbname);
                $userData = $userModel->where('email',$email)->update([
                    'password' => Hash::make($request->password),
                    'status' => true,
                ]);
                return view('emails.confirm', ['email' => $email, 'project' => $project]);
            } catch (\Throwable $th) {
                return view('emails.confirm', ['name'=> $name,'email' => $email, 'project' => $project, 'error' => $th->getMessage()]);
            }
        
        
    }

    public function errorConfirm(Request $request){
        Mail::to('getdataroot@gmail.com')->send(new ConfirmError($request->name,
                                                                $request->email,
                                                                $request->project,
                                                                $request->error,
                                                            ));
        $html = '
            <div style="font-family: Arial; padding: 20px;">
                <h2 style="color: green;">Confirmação de Cadastro</h2>
                <p>Seu cadastro foi confirmado com sucesso.</p>
                <p>Você já pode acessar o sistema normalmente.</p>
            </div>
            ';

        return response($html, 200)->header('Content-Type', 'text/html');
    }

}
