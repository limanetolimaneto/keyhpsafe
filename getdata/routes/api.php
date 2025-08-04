<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\RegionsController;
use App\Http\Controllers\IncidentsController;
use App\Http\Controllers\CategoriesController;
use App\Http\Controllers\UsersController;
use App\Http\Controllers\LevelsController;
use App\Http\Controllers\EntityGroupsController;
use App\Http\Controllers\EntityTypesController;
use App\Http\Controllers\EntitiesController;
use App\Http\Controllers\PreOccurrencesController;
use App\Http\Controllers\OccurrencesController;
use App\Http\Controllers\DashboardsController;
use App\Http\Controllers\ReportsController;

// Receives {email, password} and authenticates the user
    Route::get('/map',[AuthController::class, 'map']);     
    Route::post('/login',[AuthController::class, 'login']); 

// GET MULTITENANT =============================================================================================
    // GET ALL USERS
        Route::middleware('tenant.connection')->get('/user', [UsersController::class, 'index']);
    // GET USER BASED ON THE PROVIDED VALUE
        Route::middleware('tenant.connection')->get('/user/search', [UsersController::class, 'filter']);
    //  GET ACTIVE REGION
        Route::middleware(['tenant.connection'])->get('/region/active', [RegionsController::class, 'active']);
    // GET ALL REGIONS
        Route::middleware(['tenant.connection'])->get('/region', [RegionsController::class, 'index']);
    // GET REGION BY PROVIDED FILTER
        Route::middleware(['tenant.connection'])->get('/region/search', [RegionsController::class, 'filter']);
    // GET ALL CATEGORIES
        Route::middleware('tenant.connection')->get('/category',[CategoriesController::class, 'index']);
    // GET CATEGORY BASED ON THE PROVIDED VALUE
        Route::middleware('tenant.connection')->get('/category/search', [CategoriesController::class, 'filter']);
    // GET ALL INCIDENTS
        Route::middleware('tenant.connection')->get('/incident',[IncidentsController::class, 'index']);
    // GET INCIDENTS BY PROVIDED FILTER
        Route::middleware('tenant.connection')->get('/incident/search',[IncidentsController::class, 'filter']);
    // GET ALL LEVELS
        Route::middleware('tenant.connection')->get('/level', [LevelsController::class, 'index']);
    // GET ALL ENTITY TYPES
        Route::middleware('tenant.connection')->get('/entity-type', [EntityTypesController::class, 'index']);
    // GET ALL ENTITY GROUPS
        Route::middleware('tenant.connection')->get('/entity-group', [EntityGroupsController::class, 'index']);
    // GET ALL ENTITY GROUPS
        Route::middleware('tenant.connection')->get('/entity', [EntitiesController::class, 'index']);
    // GET PREOCCURRENCES
        Route::middleware('tenant.connection')->get('/pre-occurrence/search', [PreOccurrencesController::class, 'filter']);
    // GET ALL PREOCCURRENCES
        Route::middleware('tenant.connection')->get('/pre-occurrence', [PreOccurrencesController::class, 'index']);
    // GET OCCURRENCES BY PROVIDED FILTER
        Route::middleware('tenant.connection')->get('/occurrence/search', [OccurrencesController::class, 'filter']);
    // GET REPORTS
        Route::middleware('tenant.connection')->get('/report', [ReportsController::class, 'index']);
    // GET REPORT OCCURRENCE X MONTH
        Route::middleware('tenant.connection')->get('/occurrence-month', [ReportsController::class, 'occurrenceMonth']);
// GET MULTITENANT =============================================================================================

// POST MULTITENANT =============================================================================================
    //  CREATE A NEW REGION
        Route::middleware('tenant.connection')->post('/region',[RegionsController::class, 'store']);
    //  CREATE A NEW CATEGORY
        Route::middleware('tenant.connection')->post('/category',[CategoriesController::class, 'store']);
    //  CREATE A NEW INCIDENT
        Route::middleware('tenant.connection')->post('/incident',[IncidentsController::class, 'store']);
    //  CREATE A NEW PERSON
        Route::middleware('tenant.connection')->post('/person',[PersonsController::class, 'store']);
    //  CREATE A NEW LEVEL
        Route::middleware('tenant.connection')->post('/level',[LevelsController::class, 'store']);
    //  CREATE A NEW USER
        Route::middleware('tenant.connection')->post('/user',[UsersController::class, 'store']);
    //  CREATE A NEW ENTITY TYPE
        Route::middleware('tenant.connection')->post('/entity-type',[EntityTypesController::class, 'store']);
    //  CREATE A NEW ENTITY GROUP
        Route::middleware('tenant.connection')->post('/entity-group',[EntityGroupsController::class, 'store']);
    //  CREATE A NEW ENTITY 
        Route::middleware('tenant.connection')->post('/entity',[EntitiesController::class, 'store']);
    //  CREATE A NEW PRE OCCURRENCE
        Route::middleware('tenant.connection')->post('/pre-occurrence',[PreOccurrencesController::class, 'store']);
    //  CREATE A NEW OCCURRENCE
        Route::middleware('tenant.connection')->post('/occurrence',[OccurrencesController::class, 'store']);
// POST MULTITENANT =============================================================================================

// PUT MULTITENANT ==============================================================================================
    // UPDATE A REGION
        Route::middleware('tenant.connection')->put('/region/{id}', [RegionsController::class, 'update']);
    // UPDATE A CATEGORY
        Route::middleware('tenant.connection')->put('/category/{id}', [CategoriesController::class, 'update']);
    // UPDATE AN INCIDENT
        Route::middleware('tenant.connection')->put('/incident/{id}', [IncidentsController::class, 'update']);
    // UPDATE THE DEFAULT REGION ON USERS TABLE
        Route::middleware('tenant.connection')->put('/user/activate/{id}', [UsersController::class, 'activate']);
    // UPDATE THE ACCESS PERMISSIONS 
        Route::middleware('tenant.connection')->put('/level/{id}', [LevelsController::class, 'update']);
    // UPDATE THE USER DETAILS
        Route::middleware('tenant.connection')->put('/user/{id}', [UsersController::class, 'update']);
    // UPDATE THE ENTITY CASE
        Route::middleware('tenant.connection')->put('/entity/{id}', [EntitiesController::class, 'update']);
    // UPDATE THE ENTITY TYPE
        Route::middleware('tenant.connection')->put('/entity-type/{id}', [EntityTypesController::class, 'update']);
    // UPDATE THE ENTITY GROUP
        Route::middleware('tenant.connection')->put('/entity-group/{id}', [EntityGroupsController::class, 'update']);
    // UPDATE THE REPORT 
        Route::middleware('tenant.connection')->put('/report/{id}', [ReportsController::class, 'update']);
// PUT MULTITENANT ==============================================================================================


// DELETE MULTITENANT ===========================================================================================
    // DELETE A REGION
        Route::middleware('tenant.connection')->delete('/region/{id}', [RegionsController::class, 'delete']);
    // DELETE A CATEGORY
        Route::middleware('tenant.connection')->delete('/category/{id}', [CategoriesController::class, 'delete']);
    // DELETE AN INCIDENT
        Route::middleware('tenant.connection')->delete('/incident/{id}', [IncidentsController::class, 'delete']);
    // DELETE A LEVEL
        Route::middleware('tenant.connection')->delete('/level/{id}', [LevelsController::class, 'delete']);
    // DELETE A USER
        Route::middleware('tenant.connection')->delete('/user/{id}', [UsersController::class, 'delete']);
// DELETE MULTITENANT ===========================================================================================

// GET MAIN / MULTITENANT =======================================================================================
    // GET ALL THE PROJECTS FROM THE MAIN DATABASE
        Route::get('/dashboard/projects', [DashboardsController::class, 'projectIndex']);
    // GET THE PUBLIC REGIONS FROM THE MAIN DATABASE
        Route::get('/dashboard/public-region/search', [DashboardsController::class, 'regionSearch']);
// GET MAIN / MULTITENANT =======================================================================================




// Guambiarra
    Route::get('/clear-console', function () {
        return response()->view('clear_console');
    });

// Ensures the submitted email exists in the 'email' column of the 'users' table
    Route::middleware('auth:sanctum')->get('/emailverify',[RegionsController::class, 'emailVerify']);

// Route::get('/test', function () {
//     return response()->json(['message' => 'API is working']);
// });

