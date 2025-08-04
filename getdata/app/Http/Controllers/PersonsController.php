<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Person;

class PersonsController extends Controller
{
    public function store(Request $request){
        try {
            $person = Person::create([
                'userId' => $request->userId,
                'name' => $request->name,
            ]);   
            return response()->json([
                "message" => "Person created successfully",
                "content" =>  $request->name
            ], 200);
    
        } catch (\Throwable $th) {
            \Log::error('Create person error: ' . $th->getMessage()); 
            return response()->json(['message' => 'An internal server error occurred'], 500);
        }
    }
}
