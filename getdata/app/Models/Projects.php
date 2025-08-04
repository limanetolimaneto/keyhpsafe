<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;


// == IMPORTANTE ! == //
// == 1. MODELO Project = MODELO DO BANCO DE DADOS DO PROJETO
// == 2. MODELO Projects = MODELO DO BANCO DE DADOS Getdata_main

class Projects extends Model
{
    use HasFactory;
    protected $fillable = [
        'projectname',
        'projectdescription',
        'databasename',
        'administrator',
    ];

}
