<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Project;
use App\Models\Region;
use App\Models\Category;
use App\Models\Level;
use App\Models\Incident;
use App\Models\Entity;
use App\Models\EntityGroup;
use App\Models\EntityType;
USE App\Models\PreOccurrence;
USE App\Models\Occurrence;
use App\Models\Report;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;

class EmmaSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run()
    {
        //  PROJECT ===========================================================
            DB::connection('tenant')->table('project')->insert([
                'projectname' => 'Emma',
                'projectdescription' => 'Emmas Project' ,
                'databasename' => 'getdata_1',
                'administrator' => 'admin@email.com',
            ]);
        //  PROJECT ===========================================================

        //  USERS =============================================================
            // DB::statement('SET FOREIGN_KEY_CHECKS=0;'); // Desativa validação de FK
            DB::connection('tenant')->table('users')->insert([
                [
                    'name' => 'admin',
                    'email' => 'admin@email.com',
                    'password' => Hash::make('123'),
                    'status' => 1,
                    'level_id' => null,
                    'project'=>'Emma',
                    'ownership'=>'native',
                    'db_name' => 'getdata_1',
                    'regions_ids' => json_encode([1,2,3,4]),
                    'default_region' => null,
                ],
                [
                    'name' => 'coordinator',
                    'email' => 'coordinator@email.com',
                    'password' => Hash::make('123'),
                    'status' => 1,
                    'level_id' => null,
                    'project'=>'Emma',
                    'ownership'=>'native',
                    'db_name' => 'getdata_1',
                    'regions_ids' => json_encode([1,2,4]),
                    'default_region' => null,
                ],
                [
                    'name' => 'reporter',
                    'email' => 'reporter@email.com',
                    'password' => Hash::make('123'),
                    'status' => 1,
                    'level_id' => null,
                    'project'=>'Emma',
                    'ownership'=>'native',
                    'db_name' => 'getdata_1',
                    'regions_ids' => json_encode([1,4]),
                    'default_region' => null,
                ],
                [
                    'name' => 'viewer',
                    'email' => 'viewer@email.com',
                    'password' => Hash::make('123'),
                    'status' => 1,
                    'level_id' => null,
                    'project'=>'Emma',
                    'ownership'=>'native',
                    'db_name' => 'getdata_1',
                    'regions_ids' => json_encode([1]),
                    'default_region' => null,
                ],
            ]);
            // DB::statement('SET FOREIGN_KEY_CHECKS=1;'); // Reativa validação de FK
        //  USERS =============================================================

        //  REGIONS ===========================================================
            $regions = [
                [
                    'user_id' => 1,
                    'name' => 'Cape Town Main Region',
                    'description' => 'Cape Town Default Region',
                    'active' => 1,
                    'latitude' => '-33.9221',
                    'longitude' => '18.4231',
                    'zones' => json_encode([
                        "type" => "FeatureCollection",
                        "features" => [
                            [
                                "type" => "Feature",
                                "geometry" => [
                                    "type" => "Polygon", 
                                    "coordinates" => [
                                        [
                                            [18.425058, -33.92017], 
                                            [18.432609, -33.924408], 
                                            [18.425315, -33.93185], 
                                            [18.418837, -33.926829], 
                                            [18.425058, -33.92017],
                                        ]
                                    ]
                                ],
                                "properties" => [
                                    "name" => "Station", 
                                    "color" => "#e48d0b",
                                ]
                            ],
                            [
                                "type" => "Feature", 
                                "geometry" => [                                
                                    "type" => "Polygon",
                                    "coordinates" => [
                                        [
                                            [18.41742, -33.901971], 
                                            [18.411371, -33.905853], 
                                            [18.414588, -33.909094], 
                                            [18.420423, -33.904179], 
                                            [18.41742, -33.901971],
                                        ]    
                                    ]
                                ],
                                "properties" => [
                                    "name" => "waterfront", 
                                    "color" => "#6f42c1",
                                ]
                            ],
                            [
                                "type" => "Feature",
                                "geometry" => [
                                    "type"=> "Polygon", 
                                    "coordinates" => [
                                        [
                                            [18.441281, -33.926616], 
                                            [18.451019, -33.927577], 
                                            [18.450118, -33.933666], 
                                            [18.440723, -33.93128], 
                                            [18.441281, -33.926616],
                                        ]
                                    ]
                                ],
                                "properties" => [
                                    "name" => "woodstock", 
                                    "color" => "#28a745",
                                ]
                            ] 
                        ]
                    ])             
                ],
                [
                    'user_id' => 1,
                    'name' => 'Pretoria Main Region',
                    'description' => 'Pretoria Default Region',
                    'active' => 0,
                    'latitude' => '-25.7597',
                    'longitude' => '28.1869'
                ],
                [
                    'user_id' => 1,
                    'name' => 'Bloemfontein Main Region',
                    'description' => 'Bloemfontein Default Region',
                    'active' => 0,
                    'latitude' => '-29.1115',
                    'longitude' => '26.2225'
                ],
                [
                    'user_id' => 1,
                    'name' => 'Hanover Park',
                    'description' => 'community Work - HP',
                    'active' => 0,
                    'latitude' => '-33.9943',
                    'longitude' => '18.5297',
                    'zones' => json_encode([
                        "type" => "FeatureCollection",
                        "features" => [
                            [
                                "type" => "Feature",
                                "geometry" => [
                                    "type" => "Polygon",
                                    "coordinates" => [
                                        [
                                            [18.526768, -33.99128],
                                            [18.531037, -33.991084],
                                            [18.531337, -33.994714],
                                            [18.527047, -33.995016],
                                            [18.526768, -33.99128]
                                        ]
                                    ]
                                ],
                                "properties" => [
                                    "name" => "middestad",
                                    "color" => "#3388ff"
                                ]
                            ],
                            [
                                "type" => "Feature",
                                "geometry" => [
                                    "type" => "Polygon",
                                    "coordinates" => [
                                        [
                                            [18.521107, -33.993226],
                                            [18.525955, -33.992799],
                                            [18.525826, -33.997318],
                                            [18.521579, -33.996784],
                                            [18.521107, -33.993226]
                                        ]
                                    ]
                                ],
                                "properties" => [
                                    "name" => "buurt",
                                    "color" => "#8b0000"
                                ]
                            ],
                            [
                                "type" => "Feature",
                                "geometry" => [
                                    "type" => "Polygon",
                                    "coordinates" => [
                                        [
                                            [18.533211, -33.991364],
                                            [18.537373, -33.991435],
                                            [18.537974, -33.997235],
                                            [18.533941, -33.997804],
                                            [18.533211, -33.991364]
                                        ]
                                    ]
                                ],
                                "properties" => [
                                    "name" => "sakesone",
                                    "color" => "#28a745"
                                ]
                            ]
                        ]
                    ])
                ]
            ];
            foreach ($regions as $region) {
                Region::create($region);
            }
        //  REGIONS ===========================================================

        //  CATEGORIES ========================================================
            $categories = [
                [
                    'user_id' => 1,
                    'regions_ids' => [1,2,3,4],
                    'name' => 'Criminal',

                ],
                [
                    'user_id' => 1,
                    'regions_ids' => [1,2,3,4],
                    'name' => 'Accidental'
                ],
                [
                    'user_id' => 1,
                    'regions_ids' => [1,2,3,4],
                    'name' => 'Others'
                ]
            ];
            foreach($categories as $cat){
                Category::create($cat);
            };
        //  CATEGORIES ========================================================

        //  INCIDENTS =========================================================
            $incidents =[
                [
                    'user_id' => 1,
                    'name' => 'Break-in',
                    'description' => 'Unauthorized entry into a building or property, usually with the intent to commit theft or cause damage. Often referred to as burglary',
                    'category_id' => 1,
                ],
                [
                    'user_id' => 1,
                    'name' => 'Theft',
                    'description' => 'Taking someone’s property without permission and without direct confrontation. No violence or threats are used',
                    'category_id' => 1,
                ],
                [
                    'user_id' => 1,
                    'name' => 'Robbery',
                    'description' => 'Taking property from a person through violence, intimidation, or threats. This includes armed robbery and muggings',
                    'category_id' => 1,
                ],
                [
                    'user_id' => 1,
                    'name' => 'Vehicle Incident',
                    'description' => 'A non-fatal collision involving a person and a moving vehicle',
                    'category_id' => 2,
                ],
                [
                    'user_id' => 1,
                    'name' => 'Crowd',
                    'description' => 'Presence of a group of people in a common area, possibly causing obstruction or concern',
                    'category_id' => 3,
                ]
            ];
            foreach ($incidents as $inc) {
                Incident::create($inc);
            }
        //  INCIDENTS =========================================================
        
        //  LEVELS ============================================================
            DB::table('levels')->insert([
                [
                    'user_id' => 1,
                    'name' => 'admin',
                    'description' => 'Nível de acesso total ao sistema.',
                    'access' => json_encode([
                        'users' => [
                            'permissions' => [
                                "screen" => true,
                                "list" => true,
                                "edit" => true,
                                "delete" => true,
                                "create" => true,
                                "activate" => true,
                                "access" => true,
                            ]
                        ],
                        'access' => [
                            'permissions' => [
                                "screen" => true,
                                "list" => true,
                                "edit" => true,
                                "delete" => true,
                                "create" => true,
                            ]
                        ],
                        'regions' => [
                            'permissions' => [
                                'screen' => true,
                                'list' => true,
                                'edit' => true,
                                'delete' => true,
                                'create' => true,
                                'activate' => true,
                                'add_visitor' => true,
                                'list_zones' => true,
                                'manage_zones' => true,
                            ]
                        ],
                        'categories' => [
                            'permissions' => [
                                "screen" => true,
                                "list" => true,
                                "edit" => true,
                                "delete" => true,
                                "create" => true,
                            ]
                        ],
                        'incidents' => [
                            'permissions' => [
                                "screen" => true,
                                "list" => true,
                                "edit" => true,
                                "delete" => true,
                                "create" => true,
                            ]
                        ],
                        'entities' => [
                            'permissions' => [
                                "screen" => true,
                                "list" => true,
                                "edit" => true,
                                "delete" => true,
                                "create" => true,
                            ]
                        ],
                        'occurrences' => [
                            'permissions' => [
                                "screen" => true,
                                "list" => true,
                                "edit" => true,
                                "delete" => true,
                                "create" => true,
                                "cancel" => true,
                            ]
                        ],
                        'pre-occurrences' => [
                                'permissions' => [
                                    "screen" => true,
                                    "list" => true,
                                    "edit" => true,
                                    "delete" => true,
                                    "create" => true,
                                    "import" => true,
                                ]
                        ],
                        'notifications' => [
                                'permissions' => [
                                    "screen" => true,
                                    "list" => true,
                                    "edit" => true,
                                    "delete" => true,
                                    "create" => true,
                                    "reply" => true,
                                ]
                        ],
                        'notification_response' => [
                                'permissions' => [
                                    "screen" => true,
                                    "list" => true,
                                    "edit" => true,
                                    "delete" => true,
                                    "create" => true,
                                    "cancel" => true,
                                ]
                        ],
                        'vr' => [
                            'permissions' => [
                                "screen" => true,
                                "list" => true,
                                "edit" => true,
                                "delete" => true,
                                "create" => true,
                                "cancel" => true,
                                "import" => true,
                            ]
                        ],
                        'reports' => [
                            'permissions' => [
                                "screen" => true,
                                "manage_layout" => true,
                                "generate" => true,
                            ]
                        ],
                    ]),
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'user_id' => 1,
                    'name' => 'coordinator',
                    'description' => 'Coordenador regional com permissões específicas.',
                    'access' => json_encode([
                        'users' => [
                            'permissions' => [
                                "screen" => true,
                                "list" => true,
                                "edit" => false,
                                "delete" => false,
                                "create" => false,
                                "activate" => false,
                                "access" => false,
                            ]
                        ],
                        'access' => [
                            'permissions' => [
                                "screen" => true,
                                "list" => true,
                                "edit" => false,
                                "delete" => false,
                                "create" => false,
                            ]
                        ],
                        'regions' => [
                            'permissions' => [
                                'screen' => true,
                                'list' => true,
                                'edit' => false,
                                'delete' => false,
                                'create' => false,
                                'activate' => false,
                                'add_visitor' => false,
                                'list_zones' => true,
                                'manage_zones' => true,
                            ]
                        ],
                        'categories' => [
                            'permissions' => [
                                "screen" => true,
                                "list" => true,
                                "edit" => true,
                                "delete" => true,
                                "create" => true,
                            ]
                        ],
                        'incidents' => [
                            'permissions' => [
                                "screen" => true,
                                "list" => true,
                                "edit" => true,
                                "delete" => true,
                                "create" => true,
                            ]
                        ],
                        'entities' => [
                            'permissions' => [
                                "screen" => true,
                                "list" => true,
                                "edit" => true,
                                "delete" => true,
                                "create" => true,
                            ]
                        ],
                        'occurrences' => [
                            'permissions' => [
                                "screen" => true,
                                "list" => true,
                                "edit" => true,
                                "delete" => false,
                                "create" => true,
                                "cancel" => false,
                            ]
                        ],
                        'pre-occurrences' => [
                                'permissions' => [
                                    "screen" => true,
                                    "list" => true,
                                    "edit" => true,
                                    "delete" => true,
                                    "create" => true,
                                    "import" => true,
                                ]
                        ],
                        'notifications' => [
                                'permissions' => [
                                    "screen" => true,
                                    "list" => true,
                                    "edit" => true,
                                    "delete" => true,
                                    "create" => true,
                                    "reply" => true,
                                ]
                        ],
                        'notification_response' => [
                                'permissions' => [
                                    "screen" => true,
                                    "list" => true,
                                    "edit" => true,
                                    "delete" => true,
                                    "create" => true,
                                    "cancel" => true,
                                ]
                        ],
                        'vr' => [
                            'permissions' => [
                                "screen" => true,
                                "list" => true,
                                "edit" => true,
                                "delete" => true,
                                "create" => true,
                                "cancel" => true,
                                "import" => true,
                            ]
                        ],
                        'reports' => [
                            'permissions' => [
                                "screen" => true,
                                "manage_layout" => false,
                                "generate" => true,
                            ]
                        ],
                    ]), 
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'user_id' => 1,
                    'name' => 'reporter',
                    'description' => 'Usuário de campo com permissões limitadas.',
                    'access' => json_encode([
                        'users' => [
                            'permissions' => [
                                "screen" => false,
                                "list" => false,
                                "edit" => false,
                                "delete" => false,
                                "create" => false,
                                "activate" => false,
                                "access" => false,
                            ]
                        ],
                        'access' => [
                            'permissions' => [
                                "screen" => false,
                                "list" => false,
                                "edit" => false,
                                "delete" => false,
                                "create" => false,
                            ]
                        ],
                        'regions' => [
                            'permissions' => [
                                'screen' => true,
                                'list' => true,
                                'edit' => false,
                                'delete' => false,
                                'create' => false,
                                'activate' => false,
                                'add_visitor' => false,
                                'list_zones' => true,
                                'manage_zones' => false,
                            ]
                        ],
                        'categories' => [
                            'permissions' => [
                                "screen" => true,
                                "list" => true,
                                "edit" => false,
                                "delete" => false,
                                "create" => false,
                            ]
                        ],
                        'incidents' => [
                            'permissions' => [
                                "screen" => true,
                                "list" => true,
                                "edit" => false,
                                "delete" => false,
                                "create" => false,
                            ]
                        ],
                        'entities' => [
                            'permissions' => [
                                "screen" => false,
                                "list" => false,
                                "edit" => false,
                                "delete" => false,
                                "create" => false,
                            ]
                        ],
                        'occurrences' => [
                            'permissions' => [
                                "screen" => true,
                                "list" => true,
                                "edit" => false,
                                "delete" => false,
                                "create" => false,
                                "cancel" => false,
                            ]
                        ],
                        'pre-occurrences' => [
                                'permissions' => [
                                    "screen" => true,
                                    "list" => true,
                                    "edit" => true,
                                    "delete" => true,
                                    "create" => true,
                                    "import" => false,
                                ]
                        ],
                        'notifications' => [
                                'permissions' => [
                                    "screen" => true,
                                    "list" => true,
                                    "edit" => true,
                                    "delete" => true,
                                    "create" => true,
                                    "reply" => false,
                                ]
                        ],
                        'notification_response' => [
                                'permissions' => [
                                    "screen" => true,
                                    "list" => true,
                                    "edit" => false,
                                    "delete" => false,
                                    "create" => false,
                                    "cancel" => false,
                                ]
                        ],
                        'vr' => [
                            'permissions' => [
                                "screen" => true,
                                "list" => true,
                                "edit" => true,
                                "delete" => true,
                                "create" => true,
                                "cancel" => true,
                                "import" => true,
                            ]
                        ],
                        'reports' => [
                            'permissions' => [
                                "screen" => false,
                                "manage_layout" => false,
                                "generate" => false,
                            ]
                        ],
                    ]), 
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'user_id' => 1,
                    'name' => 'viewer',
                    'description' => 'Usuário com visualização limitada.',
                    'access' => json_encode([
                        'users' => [
                            'permissions' => [
                                "screen" => false,
                                "list" => false,
                                "edit" => false,
                                "delete" => false,
                                "create" => false,
                                "activate" => false,
                                "access" => false,
                            ]
                        ],
                        'access' => [
                            'permissions' => [
                                "screen" => false,
                                "list" => false,
                                "edit" => false,
                                "delete" => false,
                                "create" => false,
                            ]
                        ],
                        'regions' => [
                            'permissions' => [
                                'screen' => false,
                                'list' => false,
                                'edit' => false,
                                'delete' => false,
                                'create' => false,
                                'activate' => false,
                                'add_visitor' => false,
                                'list_zones' => true,
                                'manage_zones' => false,
                            ]
                        ],
                        'categories' => [
                            'permissions' => [
                                "screen" => false,
                                "list" => false,
                                "edit" => false,
                                "delete" => false,
                                "create" => false,
                            ]
                        ],
                        'incidents' => [
                            'permissions' => [
                                "screen" => false,
                                "list" => false,
                                "edit" => false,
                                "delete" => false,
                                "create" => false,
                            ]
                        ],
                        'entities' => [
                            'permissions' => [
                                "screen" => false,
                                "list" => false,
                                "edit" => false,
                                "delete" => false,
                                "create" => false,
                            ]
                        ],
                        'occurrences' => [
                            'permissions' => [
                                "screen" => false,
                                "list" => false,
                                "edit" => false,
                                "delete" => false,
                                "create" => false,
                                "cancel" => false,
                            ]
                        ],
                        'pre-occurrences' => [
                                'permissions' => [
                                    "screen" => false,
                                    "list" => false,
                                    "edit" => false,
                                    "delete" => false,
                                    "create" => false,
                                    "import" => false,
                                ]
                        ],
                        'notifications' => [
                                'permissions' => [
                                    "screen" => true,
                                    "list" => true,
                                    "edit" => true,
                                    "delete" => true,
                                    "create" => true,
                                    "reply" => false,
                                ]
                        ],
                        'notification_response' => [
                                'permissions' => [
                                    "screen" => true,
                                    "list" => true,
                                    "edit" => false,
                                    "delete" => false,
                                    "create" => false,
                                    "cancel" => false,
                                ]
                        ],
                        'vr' => [
                            'permissions' => [
                                "screen" => true,
                                "list" => true,
                                "edit" => true,
                                "delete" => true,
                                "create" => true,
                                "cancel" => true,
                                "import" => false,
                                ]
                        ],
                        'reports' => [
                                'permissions' => [
                                    "screen" => false,
                                    "manage_layout" => false,
                                    "generate" => false,
                                ]
                        ],
                    ]), 
                    'created_at' => now(),
                    'updated_at' => now(),
                ]
            ]);
        //  LEVELS ============================================================

        //  UPDATE USERS LEVELS ==============================================
            $usersLevels = [
                1 => 1, // admin
                2 => 2, // coordinator
                3 => 3, // reporter
                4 => 4, // viewer
            ];

            foreach ($usersLevels as $userId => $levelId) {
                DB::connection('tenant')
                    ->table('users')
                    ->where('id', $userId)
                    ->update([
                        'level_id' => $levelId,
                        'default_region' => 1,
                    ]);
            }
        //  UPDATE USERS LEVELS ==============================================

        //  ENTITIES_GROUP ====================================================
            $entities_group = [
                [
                    'user_id' => 1,
                    'regions_ids' => [1],
                    'name' => 'Default Group',
                    'description'=> 'Default Group',
                    'public_exposure_evidence' => null,
                    'notes' => 'Aliquid dolores! Eos incidunt itaque ad blanditiis ratione eos placeat recusandae sit nihil consequatur et porro omnis. Aut facilis sunt vel quae debitis est consequatur accusamus est mollitia galisum. ',
                    'img' => null,
                    'evdc' => null,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]
            ];
            foreach($entities_group as $cat){
                EntityGroup::create($cat);
            };
        //  ENTITIES_GROUP ====================================================

        //  ENTITIES_TYPE =====================================================
            $entities_type = [
                [
                    'user_id' => 1,
                    'regions_ids' => [1],
                    'name' => 'Individual',
                    'classification' => 'Individual',
                    'description' => 'Default Individual Type',
                    'notes' => 'consequatur alias id sint suscipit eos quia sunt ad', 
                ],
                [
                    'user_id' => 1,
                    'regions_ids' => [1],
                    'name' => 'Association',
                    'classification' => 'Association',
                    'description' => 'Default Association Type',
                    'notes' => 'Molestiae quo molestiae culpa At re', 
                ]
                ];
            foreach($entities_type as $cat){
                EntityType::create($cat);
            };
        //  ENTITIES_TYPE =====================================================

        //  ENTITIES ==========================================================
            $entities = [
                [
                    'user_id' => 1,
                    'entities_group_id' => null,
                    'entities_type_id' => 1,
                    'regions_ids' => [1,4],
                    'name' => 'Elon Musk',
                    'code'=> null,
                    'display' => 'name',
                    'description' => 'Former resident of the Hanover Park community',
                    'public_exposure_evidence' => null,
                    'notes' => 'The name of the individual represented here was provided by the local population to one of the volunteer collaborators of this project. No official documents were accessed, therefore there is no guarantee that the information is 100% accurate',
                    'img' => null,
                    'evdc' => null,
                ],
                 [
                    'user_id' => 1,
                    'entities_group_id' => null,
                    'entities_type_id' => 1,
                    'regions_ids' => [1,4],
                    'name' => 'Donald Trump',
                    'code'=> null,
                    'display' => 'name',
                    'description' => 'Former resident of the Hanover Park community',
                    'public_exposure_evidence' => null,
                    'notes' => 'The name of the individual represented here was provided by the local population to one of the volunteer collaborators of this project. No official documents were accessed, therefore there is no guarantee that the information is 100% accurate',
                    'img' => null,
                    'evdc' => null,
                ]
            ];
            foreach($entities as $cat){
                Entity::create($cat);
            };
        //  ENTITIES ==========================================================

        //  PRE OCCURRENCES ===================================================
            $preOcc = [
                [
                    "user_id" => 3,
                    "region_id" => 4,
                    "date"=> "2025-01-05",
                    "time"=> "10:32",
                    "location"=> "Surwood Walk",   
                    "landmark"=>"",
                    "description"=>"Gangsters with guns standing around",
                    "status"=>"pending",
                ],
                [
                    "user_id" => 3,
                    "region_id" => 4,
                    "date"=> "2025-01-05",
                    "time"=> "13:40",
                    "location"=> "Walvis Hof/Lomond Court",   
                    "landmark"=>"",
                    "description"=>"Shots going off",
                    "status"=>"pending",
                ],
                [
                    "user_id" => 3,
                    "region_id" => 4,
                    "date"=> "2025-01-06",
                    "time"=> "20:40",
                    "location"=> "Lansport Road",   
                    "landmark"=>"",
                    "description"=>"Laying in front of gate. Stood up with blood running from his neck",
                    "status"=>"pending",
                ],
                [
                    "user_id" => 3,
                    "region_id" => 4,
                    "date"=> "2025-01-12",
                    "time"=> "22:00",
                    "location"=> "Walvis Hof",   
                    "landmark"=>"",
                    "description"=>"Shooting",
                    "status"=>"pending",
                ],
                [
                    "user_id" => 3,
                    "region_id" => 4,
                    "date"=> "2025-01-20",
                    "time"=> "23:00",
                    "location"=> "Athburg",   
                    "landmark"=>"near the mosque/PPK",
                    "description"=>"Shooting",
                    "status"=>"pending",
                ],
                [
                    "user_id" => 3,
                    "region_id" => 4,
                    "date"=> "2025-02-01",
                    "time"=> "03:00",
                    "location"=> "Lansur Road",   
                    "landmark"=>"",
                    "description"=>"Shooting",
                    "status"=>"pending",
                ],
                [
                    "user_id" => 3,
                    "region_id" => 4,
                    "date"=> "2025-02-01",
                    "time"=> "08:00",
                    "location"=> "Athlone Industrial",   
                    "landmark"=>"",
                    "description"=>"Shooting",
                    "status"=>"pending",
                ],
                [
                    "user_id" => 3,
                    "region_id" => 4,
                    "date"=> "2025-02-02",
                    "time"=> "14:00",
                    "location"=> "Athburg",   
                    "landmark"=>"",
                    "description"=>"Shooting",
                    "status"=>"pending",
                ],
            ];
            foreach($preOcc as $pre){
                PreOccurrence::create($pre);
            }
        //  PRE OCCURRENCES ===================================================

        //  OCCURRENCES =======================================================
            $occurrences = [
                [
                    "user_id" =>1,
                    "region_id" =>4,
                    "category_id" =>1,
                    "incident_id" =>1,
                    "pre_occurrence_id" =>null,
                    "date"=> "2025-02-10",
                    "incident_time" =>"13:00",
                    "location"=> "Athlone Industrial",   
                    "landmark" =>null,
                    "zone" =>null,
                    "description" =>"Break-in reported by a resident; suspect unknown and fled the scene before police arrival.",
                    "notes" =>null,
                    "extra_notes" =>null,
                    "victim" =>0,
                    "offender" =>0,
                    "injured" =>0,
                    "deceased" =>0,
                    "entity_case" =>null,
                    "media" =>null,
                    "created_at" => now(),
                    "updated_at" => now(),
                    "media_id" =>null,
                    "notification_id" =>null,
                    "notification_responses_id" =>null,
                    "reported_time" =>"13:00",
                ],
                [
                    "user_id" =>2,
                    "region_id" =>4,
                    "category_id" =>1,
                    "incident_id" =>2,
                    "pre_occurrence_id" =>null,
                    "date"=> "2025-02-11",
                    "incident_time" =>"15:20",
                    "location"=> "Columbine Place",   
                    "landmark" =>"Donegal Court",
                    "zone" => json_encode(["buurt"]),
                    "description" =>"The owner returned to their parked car and discovered that one of the windows had been broken. Upon inspection, they found that the car’s audio system had been stolen. The incident likely occurred while the vehicle was unattended on the street.",
                    "notes" =>"No witnesses have been identified",
                    "extra_notes" =>null,
                    "victim" =>0,
                    "offender" =>0,
                    "injured" =>0,
                    "deceased" =>0,
                    "entity_case" =>null,
                    "media" =>null,
                    "created_at" => now(),
                    "updated_at" => now(),
                    "media_id" =>null,
                    "notification_id" =>null,
                    "notification_responses_id" =>null,
                    "reported_time" =>"15:20",
                ],
                [
                    "user_id" =>2,
                    "region_id" =>4,
                    "category_id" =>1,
                    "incident_id" =>3,
                    "pre_occurrence_id" =>null,
                    "date"=> "2025-02-11",
                    "incident_time" =>"16:20",
                    "location"=> "Surwood walk",   
                    "landmark" =>null,
                    "zone" => json_encode(["buurt"]),
                    "description" =>"While walking down the street, a couple was approached by a young male suspect armed with a knife. The suspect threatened them and demanded their belongings. Both victims handed over their cellphones before the suspect fled the scene",
                    "notes" =>"No injuries were reported, and the incident has been classified as an armed robbery",
                    "extra_notes" =>null,
                    "victim" =>0,
                    "offender" =>0,
                    "injured" =>0,
                    "deceased" =>0,
                    "entity_case" =>null,
                    "media" =>null,
                    "created_at" => now(),
                    "updated_at" => now(),
                    "media_id" =>null,
                    "notification_id" =>null,
                    "notification_responses_id" =>null,
                    "reported_time" =>"16:20",
                ],
                [
                    "user_id" =>2,
                    "region_id" =>4,
                    "category_id" =>1,
                    "incident_id" =>3,
                    "pre_occurrence_id" =>null,
                    "date"=> "2025-02-11",
                    "incident_time" =>"22:00",
                    "location"=> "Stonelands",   
                    "landmark" =>"Hanover Concerns",
                    "zone" => json_encode(["middestad"]),
                    "description" =>"The store owner reported that during business hours, an unidentified individual discreetly took several items from the shelves and exited the superette without paying. The theft was only noticed after reviewing the CCTV footage. The suspect has not yet been identified",
                    "notes" =>"Several items were stolen during business hours, including alcoholic beverages, cigarettes, and snacks. The theft was not noticed immediately and was discovered after reviewing the store’s CCTV footage.",
                    "extra_notes" =>null,
                    "victim" =>0,
                    "offender" =>0,
                    "injured" =>0,
                    "deceased" =>0,
                    "entity_case" =>null,
                    "media" =>null,
                    "created_at" => now(),
                    "updated_at" => now(),
                    "media_id" =>null,
                    "notification_id" =>null,
                    "notification_responses_id" =>null,
                    "reported_time" =>"22:00",
                ],
                [
                    "user_id" =>2,
                    "region_id" =>1,
                    "category_id" =>1,
                    "incident_id" =>2,
                    "pre_occurrence_id" =>null,
                    "date"=> "2025-03-01",
                    "incident_time" =>"08:00",
                    "location"=> "Fort Wynyard Street",   
                    "landmark" =>"Ivan Toms Centre for Men's Health",
                    "zone" =>json_encode(["waterfront"]),
                    "description" =>"A man who identified himself as an employee of the Cape Town Aquarium stole a mobile phone during a fake survey. He asked the victim to hand over the device, then walked away and disappeared. ",
                    "notes" =>"The incident was reported to the authorities",
                    "extra_notes" =>null,
                    "victim" =>0,
                    "offender" =>0,
                    "injured" =>0,
                    "deceased" =>0,
                    "entity_case" =>null,
                    "media" =>null,
                    "created_at" => now(),
                    "updated_at" => now(),
                    "media_id" =>null,
                    "notification_id" =>null,
                    "notification_responses_id" =>null,
                    "reported_time" =>"13:00",
                ],
                [
                    "user_id" =>2,
                    "region_id" =>1,
                    "category_id" =>1,
                    "incident_id" =>2,
                    "pre_occurrence_id" =>null,
                    "date"=> "2025-03-01",
                    "incident_time" =>"18:10",
                    "location"=> "Portswood Road",   
                    "landmark" => "Green Point Track",
                    "zone" =>json_encode(["waterfront"]),
                    "description" =>"A bicycle was stolen from the parking area of the Cape Town Aquarium. ",
                    "notes" =>"The incident occurred when the owner briefly left it unattended. ",
                    "extra_notes" =>null,
                    "victim" =>0,
                    "offender" =>0,
                    "injured" =>0,
                    "deceased" =>0,
                    "entity_case" =>null,
                    "media" =>null,
                    "created_at" => now(),
                    "updated_at" => now(),
                    "media_id" =>null,
                    "notification_id" =>null,
                    "notification_responses_id" =>null,
                    "reported_time" =>"13:00",
                ],
            ];
            foreach ($occurrences as $occ) {
                Occurrence::create($occ);
            }
        //  OCCURRENCES =======================================================

        //  REPORTS ===========================================================
            $report = [[
                'name' => 'OCCURRENCE X MONTH',
                'header' => 'Neighborhood Community Working Group - NCWG',
                'title' => 'OCCURRENCE X MONTH',
                'subtitle' => 'OCCURRENCE REPORT BY PERIOD',
                'info1' => 'Report generated based on information collected by NCWG volunteers',
                'info2' => 'Any observations and complaints please contact: ',
                'logo1' => null,
                'logo2' => null,
            ]];
            foreach ($report as $rep) {
                Report::create($rep);
            }
        //  REPORTS ===========================================================
    }
}