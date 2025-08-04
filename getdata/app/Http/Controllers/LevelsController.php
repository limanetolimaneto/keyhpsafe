<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Level;
use App\Models\User;
use App\Http\Controllers\UsersController as userStatic;

class LevelsController extends Controller
{
    protected $connection = 'tenant';

    public function index(Request $request)
    {
        try {
            $levels = Level::on('tenant')->get();
            return response()->json([
                'message' => 'Levels listed successfully.',
                'content' => $levels
            ], 200);
        } catch (\Throwable $th) {
            \Log::error('Error listing levels: ' . $th->getMessage());
            return response()->json([
                'message' => 'An internal server error occurred.'.$th->getMessage()
            ], 500);
        }
    }

    public function store(Request $request)
    {
        try {
            $user_id = $request->user()->id;
            $default_region = $request->user()->default_region;
            Level::on('tenant')->create([
                'user_id'=> $user_id,
                'region_id'=> $default_region,
                'name' => $request->name,
                'description' => $request->description,
                'access' => json_encode([
                    'users' => [
                        'permissions' => [
                            "screen" => false,
                            "list" => false,
                            "edit" => false,
                            "delete" => false,
                            "create" => false,
                            "activate" => false,
                            "access" => false,
                        ]
                    ],
                    'regions' => [
                        'permissions' => [
                            'screen' => false,
                            'list' => false,
                            'edit' => false,
                            'delete' => false,
                            'create' => false,
                            'activate' => false,
                            'add_visitor' => false,
                            'list_zones' => false,
                            'manage_zones' => false,
                        ]
                    ],
                    'categories' => [
                        'permissions' => [
                            "screen" => false,
                            "list" => false,
                            "edit" => false,
                            "delete" => false,
                            "create" => false,
                        ]
                    ],
                    'incidents' => [
                        'permissions' => [
                            "screen" => false,
                            "list" => false,
                            "edit" => false,
                            "delete" => false,
                            "create" => false,
                        ]
                    ],
                    'occurrences' => [
                        'permissions' => [
                            "screen" => false,
                            "list" => false,
                            "edit" => false,
                            "delete" => false,
                            "create" => false,
                            "cancel" => false,
                        ]
                    ],
                    'pre-occurrences' => [
                            'permissions' => [
                                "screen" => false,
                                "list" => false,
                                "edit" => false,
                                "delete" => false,
                                "create" => false,
                                "import" => false,
                            ]
                    ],
                    'notifications' => [
                            'permissions' => [
                                "screen" => false,
                                "list" => false,
                                "edit" => false,
                                "delete" => false,
                                "create" => false,
                                "reply" => false,
                            ]
                    ],
                    'notification_response' => [
                            'permissions' => [
                                "screen" => false,
                                "list" => false,
                                "edit" => false,
                                "delete" => false,
                                "create" => false,
                                "cancel" => false,
                            ]
                    ],
                    'vr' => [
                        'permissions' => [
                            "screen" => false,
                            "list" => false,
                            "edit" => false,
                            "delete" => false,
                            "create" => false,
                            "import" => false,
                            "cancel" => false,
                            ]
                    ],
                    'reports' => [
                            'permissions' => [
                                "screen" => false,
                                "manage_layout" => false,
                                "generate" => false,
                            ]
                    ],
                ]), 
            ]);
            $userResp = userStatic::getUserDefault($request->userId);
            return response()->json([
                'message' => 'Access Level Created Successfully',
                'content' => 'The Access Level'.$request->name.' was created',
                'user' => $userResp
            ],200);
        } catch (\Throwable $th) {
            \Log::error('Error saving levels: ' . $th->getMessage());
            return response()->json([
                'message' => 'An internal server error occurred.'.$th->getMessage()
            ], 500);
        }
    }

    public function update(Request $request, $id){
        try {
            $level = Level::on('tenant')->where('id',$id);
            $validated = $request->validate([
                'access' => 'nullable|json',
            ]);
            $level->update($validated);
            $name = $request->name; 
            $user = userStatic::getUserDefault($request->user()->id);
            $levels = Level::on('tenant')->get();
            return response()->json([
                'message' => 'Levels listed successfully.',
                'content' => [$name,$levels],
                'user' => $user
            ], 200);
        } catch (\Throwable $th) {
            \Log::error('Updating level error: ' . $th->getMessage());
            return response()->json(['message' => 'Internal server error'], 500);
        }
    }

    public function delete(Request $request, $id){
        try {
            if($id==1){
                return response()->json([
                    'message' => 'This level cannot be deleted',
                    'content' => 'ADMIN LEVEL.'
                ], 400); 
            }
            $level = Level::on('tenant')->find($id);
            $levelName = $level->name;
            if (!$level) {
                return response()->json([
                    'message' => 'Level not found',
                    'content' => 'No level found with the given ID.'
                ], 404); 
            }
            // Verifica se existem usuários associados
            if ($level->users()->exists()) {
                return response()->json([
                    'message' => 'This access level cannot be deleted',
                    'content' => 'There are related users.'
                ], 400); 
            }
            // Continua com a exclusão se não houverem usuários associados
            $level->delete();
            // Recupera os niveis existentes
            $levels = Level::on('tenant')->get();
            // Recupera o Usuario logado
            $userResp = userStatic::getUserDefault($request->userId);
            return response()->json([
                'message' => 'Level deleted successfully',
                'content' => [$levelName,$levels],
                'user' => $userResp 
            ], 200);
        } catch (\Exception $e) {
            \Log::error("Deleting level error: " . $e->getMessage());
            return response()->json([
                'message' => 'An error occurred while deleting the level',
                'content' => $e->getMessage()
            ], 500);
        }

    }

    // public function index(Request $request)
    // {
    //     $permissoes = $request->get('area_permissions');

    //     if (empty($permissoes['listagem'])) {
    //         return response()->json(['message' => 'Sem permissão para listar usuários.'], 403);
    //     }

    //     // prossegue com a listagem
    // }

}
