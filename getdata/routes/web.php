<?php
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\UsersController;
use App\Http\Controllers\RegionsController;
use App\Http\Controllers\DevController;
use App\Http\Controllers\AuthController;


Route::get('/verify-user/{url}', [AuthController::class, 'verifyUser']);
Route::post('/confirm-user', [AuthController::class, 'confirmUser']);
Route::post('/error-confirm', [AuthController::class, 'errorConfirm']);
// Route::get('/verify-user/{id}', function () {
//     return view('emails.user_verification');
// });

Route::get('/', function () {
    return view('welcome');
});

Route::get('/sqlOcc',[DevController::class, 'sqlOcc']);

Route::get('/setdb', [DevController::class, 'setDatabase']);
Route::get('/freshdb', [DevController::class, 'freshDatabase']);

Route::post('/regionrandom', [RegionsController::class, 'storeRandom']);


Route::post('/user', [UsersController::class, 'store']);
Route::post('/region', [RegionsController::class, 'store']);

Route::get('/clear-console', function () {
    return response()->json([
        'message' => 'Console limpo!'
    ]);
});





// Route::middleware('auth:sanctum')->get('/page', [UsersController::class, 'page']);