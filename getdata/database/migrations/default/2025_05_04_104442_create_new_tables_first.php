<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        // Tabela de tokens
        Schema::create('personal_access_tokens', function (Blueprint $table) {
            $table->id();
            $table->morphs('tokenable');
            $table->string('name');
            $table->string('token', 64)->unique();
            $table->text('abilities')->nullable();
            $table->timestamp('last_used_at')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->timestamps();
        });
        // Tabela project sem dependencias
        Schema::create('project', function (Blueprint $table) {
            $table->id();
            $table->string('projectname');
            $table->string('projectdescription');
            $table->string('databasename');
            $table->string('administrator');
            $table->timestamps();
        });

        // Tabela USERS (referência para várias outras)
        Schema::create('users', function (Blueprint $table) {
            $table->id(); // equivale a bigIncrements
            $table->string('name');
            $table->string('email')->unique();
            $table->timestamp('email_verified_at')->nullable();
            $table->string('password');
            $table->rememberToken(); // cria varchar(100) nullable
            $table->boolean('status')->default(1);
            $table->string('project');
            $table->string('ownership');
            $table->string('db_name');
            $table->timestamps();
        });

        // Tabela REGIONS (depende de USERS)
        Schema::create('regions', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id');
            $table->string('name');
            $table->string('description')->nullable();
            $table->json('visitors')->nullable();
            $table->boolean('active')->default(1);
            $table->boolean('public')->default(0);
            $table->string('latitude')->nullable();
            $table->string('longitude')->nullable();
            $table->json('zones')->nullable();
            $table->timestamps();

            $table->foreign('user_id')
                  ->references('id')
                  ->on('users')
                  ->onDelete('restrict');
        });

        // Tabela CATEGORIES (depende de USERS e REGIONS)
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id');
            $table->string('name');
            $table->string('description')->nullable();
            $table->json('regions_ids');
            $table->timestamps();
            $table->foreign('user_id')
                  ->references('id')
                  ->on('users')
                  ->onDelete('restrict');
        });

        // Tabela INCIDENTS (depende de USERS, REGIONS e CATEGORIES)
        Schema::create('incidents', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id');
            $table->unsignedBigInteger('category_id');
            $table->string('name');
            $table->string('description')->nullable();
            $table->timestamps();

            $table->foreign('user_id')
                  ->references('id')
                  ->on('users')
                  ->onDelete('restrict');

            $table->foreign('category_id')
                  ->references('id')
                  ->on('categories')
                  ->onDelete('restrict');
        });

        // Tabela LEVELS (depende de USERS e REGIONS)
        Schema::create('levels', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id');
            $table->string('name');
            $table->string('description')->nullable();
            $table->json('access')->nullable();
            $table->timestamps();

            $table->foreign('user_id')
                  ->references('id')
                  ->on('users')
                  ->onDelete('restrict');
        });

        // Inclui a coluna level_id na tabela users como chave estrangeira da tabela levels;
        Schema::table('users', function (Blueprint $table) {
            $table->unsignedBigInteger('level_id')->nullable()->after('id');
            $table->foreign('level_id')
                  ->references('id')
                  ->on('levels')
                  ->onDelete('set null');
            $table->json('regions_ids')->nullable()->after('id'); // List of region IDs the user has access to
            $table->unsignedBigInteger('default_region')->nullable()->after('id'); // Primary region to be loaded when the user logs into the system
            $table->foreign('default_region')
                  ->references('id')
                  ->on('regions')
                  ->onDelete('set null');
        });
    }

    public function down(): void
    {
        // Remover primeiro as FKs de users que apontam para outras tabelas
        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['level_id']);
            $table->dropForeign(['default_region']);
        });

        // Remover as tabelas dependentes
        Schema::dropIfExists('incidents');
        Schema::dropIfExists('categories');
        Schema::dropIfExists('levels');
        Schema::dropIfExists('regions');
        Schema::dropIfExists('users');
        Schema::dropIfExists('project');
        Schema::dropIfExists('personal_access_tokens');
    }
};
