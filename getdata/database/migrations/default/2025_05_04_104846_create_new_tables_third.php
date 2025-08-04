<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        // == TABELA ENTITIES_GROUP == SUBSTITUI 'GANG FILIATION' DAS PLANILHAS EXCEL ==
            Schema::create('entities_group', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('user_id');
                $table->json('regions_ids')->nullable();
                $table->string('name');
                $table->string('code')->nullable()->unique();
                $table->enum('display',['name','code','both'])->default('name');
                $table->string('description')->nullable();
                $table->string('notes')->nullable();
                $table->string('public_exposure_evidence')->nullable();
                $table->string('evdc')->nullable();
                $table->string('img')->nullable();
                $table->timestamps();
                $table->foreign('user_id')
                    ->references('id')
                    ->on('users')
                    ->onDelete('restrict');
            });

        // == TABELA ENTITIES_TYPE == PESSOA, GANG OU OUTRA ENTIDADE INDIVIDUAL OU COLETIVA ==
            Schema::create('entities_type', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('user_id');
                $table->json('regions_ids');
                $table->string('name');
                $table->string('description')->nullable();
                $table->string('classification'); // A SER DEFINIDO NO CODIGO (NewEntityType) = INDIVIDUAL || ASSOCIATION
                $table->string('notes')->nullable();
                $table->timestamps();
                $table->foreign('user_id')
                    ->references('id')
                    ->on('users')
                    ->onDelete('restrict');
            });

        // == TABELA ENTITIES == ENTIDADE A SER ISERIDA NA OCORRENCIA ==
            Schema::create('entities', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('user_id');
                $table->unsignedBigInteger('entities_group_id')->nullable();
                $table->unsignedBigInteger('entities_type_id');
                $table->json('regions_ids');
                $table->string('name');
                $table->string('description')->nullable();
                $table->string('code')->nullable()->unique();
                $table->enum('display',['name','code','both'])->default('name');
                $table->string('notes')->nullable();
                $table->integer('offender_occurrences')->default(0);
                $table->integer('victim_occurrences')->default(0);
                $table->integer('just_occurrences')->default(0);
                $table->string('img')->nullable();
                $table->string('public_exposure_evidence')->nullable();
                $table->string('evdc')->nullable();
                $table->timestamps();
                $table->foreign('user_id')
                    ->references('id')
                    ->on('users')
                    ->onDelete('restrict');
                $table->foreign('entities_group_id')
                    ->references('id')
                    ->on('entities_group')
                    ->onDelete('restrict');
                $table->foreign('entities_type_id')
                    ->references('id')
                    ->on('entities_type')
                    ->onDelete('restrict');
            });
        
        // == TABELA REPORTS == 
            Schema::create('reports', function (Blueprint $table) {
                $table->id();
                $table->string('name');
                $table->string('header')->nullable();
                $table->string('title')->nullable();
                $table->string('subtitle')->nullable();
                $table->string('info1')->nullable();
                $table->string('info2')->nullable();
                $table->string('logo1')->nullable();
                $table->string('logo2')->nullable();
                $table->timestamps();
            });

    }

    public function down(): void
    {
        // Apagar na ordem inversa para evitar erros com constraints
        Schema::dropIfExists('entities');
        Schema::dropIfExists('entities_type');
        Schema::dropIfExists('entities_group');
    }
};
