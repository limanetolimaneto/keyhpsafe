<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 0. Tabela de mídias
        Schema::create('medias', function (Blueprint $table) {
            $table->id();
            $table->string('path'); // Caminho do arquivo
            $table->string('type')->nullable(); // Tipo da mídia: image, video, audio etc.
            $table->text('description')->nullable();
            $table->unsignedBigInteger('user_admin_id')->nullable(); // FK posterior
            $table->unsignedBigInteger('user_origin_id')->nullable(); // FK posterior
            $table->unsignedBigInteger('region_id')->nullable(); // FK posterior
            $table->text('medianews')->nullable(); // Link externo de referência
            $table->timestamps();
        });

        // 1. Tabela de pré-ocorrências
        Schema::create('pre_occurrences', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id');
            $table->unsignedBigInteger('region_id');
            $table->string('location')->nullable();
            $table->string('landmark')->nullable();
            $table->string('description');
            $table->date('date')->nullable();
            $table->time('time')->nullable();
            $table->json('media')->nullable();
            $table->unsignedBigInteger('media_id')->nullable();
            $table->enum('status', ['pending', 'imported', 'edited_and_imported', 'denied', 'inactive'])->default('pending');
            $table->unsignedBigInteger('occurrence_id')->nullable(); // FK posterior
            $table->timestamps();

            $table->foreign('user_id')->references('id')->on('users')->onDelete('restrict');
            $table->foreign('region_id')->references('id')->on('regions')->onDelete('restrict');
            $table->foreign('media_id')->references('id')->on('medias')->onDelete('set null');
        });

        // 2. Tabela de ocorrências
        Schema::create('occurrences', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id');
            $table->unsignedBigInteger('region_id');
            $table->unsignedBigInteger('category_id');
            $table->unsignedBigInteger('incident_id');
            $table->unsignedBigInteger('pre_occurrence_id')->nullable();
            $table->date('date');
            $table->time('incident_time');
            $table->string('location');
            $table->string('landmark')->nullable();
            $table->json('zone')->nullable();
            $table->text('description');
            $table->text('notes')->nullable();
            $table->text('extra_notes')->nullable();
            $table->integer('victim')->nullable();
            $table->integer('offender')->nullable();
            $table->integer('injured')->nullable();
            $table->integer('deceased')->nullable();
            $table->json('entity_case')->nullable();
            $table->json('media')->nullable();
            $table->timestamps();
            $table->unsignedBigInteger('media_id')->nullable();
            $table->unsignedBigInteger('notification_id')->nullable(); // FK posterior
            $table->unsignedBigInteger('notification_responses_id')->nullable(); //fk posterior
            $table->time('reported_time')->nullable();
            $table->foreign('user_id')->references('id')->on('users')->onDelete('restrict');
            $table->foreign('region_id')->references('id')->on('regions')->onDelete('restrict');
            $table->foreign('category_id')->references('id')->on('categories')->onDelete('restrict');
            $table->foreign('incident_id')->references('id')->on('incidents')->onDelete('restrict');
            $table->foreign('pre_occurrence_id')->references('id')->on('pre_occurrences')->onDelete('set null');
            $table->foreign('media_id')->references('id')->on('medias')->onDelete('set null');
        });

        // 3. Tabela de notificações
        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('occurrence_id');
            $table->unsignedBigInteger('user_id');
            $table->unsignedBigInteger('user_origin_id');
            $table->unsignedBigInteger('region_id');
            $table->text('message');
            $table->text('media_request')->nullable();
            $table->enum('status', ['pending', 'answered', 'resolved', 'inactive'])->default('pending');
            $table->timestamps();

            $table->foreign('occurrence_id')->references('id')->on('occurrences')->onDelete('restrict');
            $table->foreign('user_id')->references('id')->on('users')->onDelete('restrict');
            $table->foreign('user_origin_id')->references('id')->on('users')->onDelete('restrict');
            $table->foreign('region_id')->references('id')->on('regions')->onDelete('restrict');
        });

        // 4. Tabela de respostas de notificações
        Schema::create('notification_responses', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('notification_id');
            $table->unsignedBigInteger('occurrence_id');
            $table->unsignedBigInteger('user_id');
            $table->unsignedBigInteger('user_origin_id');
            $table->text('message');
            $table->text('media_request');
            $table->enum('status', ['pending', 'accepted', 'contested', 'resolved', 'inactive'])->default('pending');
            $table->timestamps();

            $table->foreign('notification_id')->references('id')->on('notifications')->onDelete('restrict');
            $table->foreign('occurrence_id')->references('id')->on('occurrences')->onDelete('restrict');
            $table->foreign('user_id')->references('id')->on('users')->onDelete('restrict');
            $table->foreign('user_origin_id')->references('id')->on('users')->onDelete('restrict');
        });

        // 5. Tabela de pessoas
        Schema::create('persons', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id');
            $table->unsignedBigInteger('region_id');
            $table->unsignedBigInteger('media_id');
            $table->string('name');
            $table->string('nickname');
            $table->string('address')->nullable();
            $table->text('notes')->nullable();
            $table->json('role')->nullable();
            $table->timestamps();

            $table->foreign('user_id')->references('id')->on('users')->onDelete('restrict');
            $table->foreign('region_id')->references('id')->on('regions')->onDelete('restrict');
            $table->foreign('media_id')->references('id')->on('medias')->onDelete('restrict');
        });

        // --- Adição de FKs atrasadas ---

        // FK da tabela pre_occurrences (campo occurrence_id)
        Schema::table('pre_occurrences', function (Blueprint $table) {
            $table->foreign('occurrence_id')->references('id')->on('occurrences')->onDelete('set null');
        });

        // FKs da tabela medias
        Schema::table('medias', function (Blueprint $table) {
            $table->foreign('user_admin_id')->references('id')->on('users')->onDelete('set null');
            $table->foreign('user_origin_id')->references('id')->on('users')->onDelete('set null');
            $table->foreign('region_id')->references('id')->on('regions')->onDelete('set null');
        });

        // FK da tabela occurrences (campo notification_id)
        Schema::table('occurrences', function (Blueprint $table) {
            $table->foreign('notification_id')
                ->references('id')
                ->on('notifications')
                ->onDelete('set null');
        });

        // No final da migration, após criar todas as tabelas
        Schema::table('occurrences', function (Blueprint $table) {
            $table->foreign('notification_responses_id')
                ->references('id')
                ->on('notification_responses')
                ->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::withoutForeignKeyConstraints(function () {
            Schema::dropIfExists('persons');
            Schema::dropIfExists('notification_responses');
            Schema::dropIfExists('notifications');
            Schema::dropIfExists('occurrences');
            Schema::dropIfExists('pre_occurrences');
            Schema::dropIfExists('medias');
        });
    }
};
