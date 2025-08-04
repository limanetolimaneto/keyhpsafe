<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Projects;
use App\Models\PublicRegion;

class DashboardsController extends Controller
{
    public function projectIndex(){
        try {
            $projects = Projects::get();
            return response()->json([
            'message' => '',
            'content' => $projects
        ],200);
        }catch (\Throwable $th) {
                \Log::error('Error listing projects: ' . $th->getMessage());
                return response()->json([
                    'message' => 'Error listing projects',
                    'content' => $th->getMessage()
                ], 500);
            }
        
    }
    public function regionSearch(Request $request){
        try {
            $regionList = PublicRegion::where('project_name',$request->project['projectname'])->get(); 
            return response()->json([
            'message' => '',
            'content' => $regionList
        ],200);
        }catch (\Throwable $th) {
                \Log::error('Error listing regions: ' . $th->getMessage());
                return response()->json([
                    'message' => 'Error listing regions',
                    'content' => $th->getMessage()
                ], 500);
            }
        
    }
}
