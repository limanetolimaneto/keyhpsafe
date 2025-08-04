<?php
namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Log;
use Laravel\Sanctum\PersonalAccessToken;

class SetTenantConnection
{
    public function handle(Request $request, Closure $next)
    {
        // Recupera o nome do banco de dados do parâmetro 'db_name' na URL
            $db_name = $request->query('db_name');
        // Se o db_name não for fornecido, retorna uma mensagem de erro
            if (!$db_name) {
                return response()->json(['message' => 'Tenant database not specified.'], 400);
            }
        // Configura a conexão com o banco de dados do tenant
            Config::set("database.connections.tenant.database", $db_name);
        // Salva o nome do banco de dados na request para uso posterior
            $request->attributes->set('tenant_db', $db_name);
        // Recupera o token de autenticação da requisição (Bearer token)
            $token = $request->bearerToken();
        // Verifica se o token foi fornecido
            if (!$token) {
                return response()->json(['message' => 'Authorization token not provided.'], 401);
            }
        // Força o Sanctum a usar a conexão do tenant
            $tokenModel = new PersonalAccessToken();
            // Divide o token em ID e token puro
            [$id, $plainToken] = explode('|', $token, 2);
            $hashedToken = hash('sha256', $plainToken);
            // Recupera o token de acesso
            $accessToken = \Laravel\Sanctum\PersonalAccessToken::on('tenant')
            ->where('id', $id)
            ->where('token', $hashedToken)
            ->first();
            // Verifica se o token foi encontrado
            if (!$accessToken) {
                return response()->json(['message' => 'Unauthorized 2'], 401);
            }
        // Recupera o usuário associado ao token
            $userModel = new \App\Models\User();
            $userModel->setConnectionNameDynamic($db_name);  // Usando seu método customizado
            $user = $userModel->find($accessToken->tokenable_id);
        // Define o usuário autenticado na requisição
            $request->setUserResolver(function () use ($user) {
                return $user;
            });
        // Passa a requisição para o próximo middleware
            return $next($request);
    }


}

