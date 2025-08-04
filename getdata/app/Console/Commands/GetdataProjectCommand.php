<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\File;


class GetdataProjectCommand extends Command
{
    // sudo -u www-data php artisan project:create getdata_1 EmmaSeeder
    protected $signature = 'project:create {dbname} {seedername}';
    protected $description = 'Cria um novo banco de dados para um projeto e executa as migrations';

    public function handle()
    {
        //1 RECUPERAR OS PARAMETROS DO COMANDO
            $dbname = $this->argument('dbname');   // nome do banco de dados
            $seedername = $this->argument('seedername'); // nome da classe
        //2 CRIAR O BANCO DE DADOS USANDO A CONEXAO admin
            $this->info("Criando banco de dados '$dbname'...");
                try {
                    DB::connection('admin')->statement("CREATE DATABASE `$dbname` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
                } catch (\Exception $e) {
                    $this->error("Erro ao criar o banco: " . $e->getMessage());
                    return;
                }
        //3 CRIAR O DIRETÓRIO storage/app/public/{dbname}
            $this->info("Criando diretório de armazenamento para '$dbname'...");
            $storagePath = storage_path("app/public/{$dbname}");
            // Exclui o diretorio caso ja exista
                if (file_exists($storagePath)) {
                    exec("chmod -R 0777 " . escapeshellarg($storagePath));
                    File::deleteDirectory($storagePath);   
                    $this->info("Diretório '$storagePath' já existia e foi removido.");
                }
            // Cria o novo diretório
                mkdir($storagePath, 0775, true);
            // Ajusta permissões
                @chown($storagePath, 'www-data');
                @chgrp($storagePath, 'www-data');
                @chmod($storagePath, 02775);
                $this->info("Diretório '$storagePath' criado com sucesso.");
            // if (!file_exists($storagePath)) {
            //     mkdir($storagePath, 0775, true);
            //     // Tentar ajustar permissões e grupo (se o script Artisan tiver permissão)
            //     @chown($storagePath, 'www-data');
            //     @chgrp($storagePath, 'www-data');
            //     // Setar o bit setgid para que subdiretórios herdem o grupo
            //     @chmod($storagePath, 02775); // 2 = setgid + 0775
            //     $this->info("Diretório '$storagePath' criado com sucesso.");
            // } else {
            //     File::deleteDirectory($storagePath);
            //     $this->info("Diretório '$storagePath' já existia e foi removido.");
            //     // $this->info("Diretório '$storagePath' já existe.");
            //     mkdir($storagePath, 0775, true);
            //     // Tentar ajustar permissões e grupo (se o script Artisan tiver permissão)
            //     @chown($storagePath, 'www-data');
            //     @chgrp($storagePath, 'www-data');
            //     // Setar o bit setgid para que subdiretórios herdem o grupo
            //     @chmod($storagePath, 02775); // 2 = setgid + 0775
            //     $this->info("Diretório '$storagePath' criado com sucesso.");
            // }
        //4 CONFIGURAR CONEXAO TEMPORARIA COM O NOVO BANCO
            Config::set("database.connections.tenant.database", $dbname);
        //5 EXECUTAR MIGRATIONS
            $this->info("Executando migrations no banco '$dbname'...");
            Artisan::call('migrate', [
                '--database' => 'tenant',
                '--path' => "/database/migrations/default",
                '--force' => true
            ]);
            $this->info(Artisan::output());
        //6 EXECUTAR SEEDERS
            $this->info("Executando seeders no banco '$dbname'...");
            Artisan::call('db:seed', ['--class' => $seedername, '--database' => 'tenant']);
        //7 FINALIZA A EXECUCAO
            $this->info("Projeto '$dbname' criado com sucesso!");
    }
}
