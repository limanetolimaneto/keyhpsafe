<?php
namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckAreaAccess
{
    public function handle(Request $request, Closure $next)
    {
        // Só garante que temos um user autenticado (feito pelo sanctum)
        if (!auth()->check()) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }
        
        return $next($request);
    }
    
}
