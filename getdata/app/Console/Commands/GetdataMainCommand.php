<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Artisan;

class GetdataMainCommand extends Command
{
    /**
     * The name and signature of the console command.
     * The console command description.
     * @var string
     */
    protected $signature = 'projectmain:create';
    protected $description = 'Cria um novo banco de dados getdata_main';

    /**
     * Execute the console command.
     *
     * @return int
     */
    public function handle()
    {
        $dbName = config('database.connections.mysql.database');
        $charset = config('database.connections.mysql.charset', 'utf8mb4');
        $collation = config('database.connections.mysql.collation', 'utf8mb4_unicode_ci');
    
        // Conecta-se ao MySQL sem selecionar banco (banco null)
        $defaultConnection = config('database.default');
        Config::set("database.connections.$defaultConnection.database", null);
    
        try {
            DB::statement("CREATE DATABASE IF NOT EXISTS `$dbName` CHARACTER SET $charset COLLATE $collation");
            $this->info("Banco de dados `$dbName` criado (ou já existia).");
        } catch (\Exception $e) {
            $this->error("Erro ao criar o banco: " . $e->getMessage());
            return Command::FAILURE;
        }
    
        // Restaura a config original para usar na migration
        Config::set("database.connections.$defaultConnection.database", $dbName);
    
        DB::purge('mysql');
        DB::reconnect('mysql');
        
        // Executa as migrations e seeders
        $this->info("Executando migrations no banco '$dbName'...");
        Artisan::call('migrate');

        $this->info("Executando seeders no banco '$dbName'...");
        Artisan::call('db:seed', ['--class' => 'MainSeeder']);
    
        $this->info("Banco `$dbName` migrado e populado com sucesso.");
        return Command::SUCCESS;
    }
    
}
