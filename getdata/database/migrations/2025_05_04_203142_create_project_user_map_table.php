<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('map', function (Blueprint $table) {
            $table->id();
            $table->string('email');
            $table->string('project');
            $table->string('dbname'); // nome do banco
            $table->enum('ownership', ['native', 'visitor']);
            $table->timestamps();
        });


        Schema::create('public_region', function (Blueprint $table) {
            $table->id();
            $table->string('project_name');
            $table->string('database_name');
            $table->integer('region_id');
            $table->string('region_name');
            $table->string('email_admin');
            $table->boolean('public');
            $table->timestamps();
        });

        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            $table->string('projectname');
            $table->string('projectdescription');
            $table->string('databasename');
            $table->string('administrator');
            $table->timestamps();
        });
    }
    

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('projects');
        Schema::dropIfExists('public_region');
        Schema::dropIfExists('map');
    }
};
