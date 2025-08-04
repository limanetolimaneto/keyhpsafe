<!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <title>Error Message</title>
            </head>
            <body>
               <p>USER CONFIRMATION ERROR</p>
               <br>
               <p>USER NAME</p>
               <p class="indent">{{$name}}</p>
               <p>USER EMAIL</p>
               <p class="indent">{{$email}}</p>
               <p>USER PROJECT</p>
               <p class="indent">{{$project}}</p>
               <p>CONTENT</p>
               <p class="indent">{{$error}}</p>
            </body>
            <style>
                .indent{
                   margin-left: 10px;
                }
            </style>
            </html>