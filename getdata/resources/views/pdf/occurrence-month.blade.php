<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <!-- <title>{{ $data['title'] ?? 'Report' }}</title> -->
  
</head>
<body style="font-family: Arial, sans-serif; margin: 30px 40px; color: #333;">
        <div>
            <img style="width:160px; height:60px" src="/var/www/html/PLATAFORMA/getdata/storage/app/public/image/_logo.png" alt="Logo" >
            <div style="float:right;">
                <h3 style="margin:0 0 4px 0;text-align:center;">{{ $data['header'] }}</h3>
                <h5 style="margin:0;text-align:center;">{{ $data['info1'] }}</h5>
                <h5 style="margin:0;text-align:center;">{{ $data['info2'] }}</h5>
            </div>
        </div>
        
        <div  style="margin: 10px 0px;border-style:solid none solid none;border-color:black; border-width:1px;">
            <h5 style="text-align:center;margin: 0;">{{ $data['title'] }}</h5>
            <h6 style="text-align:center;margin: 0;">{{ $data['subtitle'] }}</h6>
        </div>

        <table class="report-table" cellspacing='0'>
            @if($filters['analyticalListing']=='true')     

                @foreach ($val as $ano => $anoGrupo)
                        <tr><td class="year-head" colspan="4">{{ $ano }}</td></tr>
                            @foreach ($anoGrupo as $mes => $mesGrupo)
                                <tr><td class="month-head" colspan="4">{{ $mes }}</td></tr>
                                    @foreach($mesGrupo as $i => $item)
                                        <tr>
                                            <td class="item-body" style="width:8%"><b>{{ $item->id }}</b></td>
                                            <td class="item-body" style="width:20%"><b>Day</b>{{ \Carbon\Carbon::parse($item->date)->format('l') }} - {{substr($item->date ,8,2)}}</td>
                                            <td class="item-body" style="width:20%"><b>Incident</b>{{ $item->incident->name}}</td>
                                            <td class="item-body" ><b>Location</b>{{ $item->location }}</td>
                                        </tr>
                                        <tr>
                                            <td class="item-body-description" colspan="4">
                                                <b>Description</b><br>
                                                {{ $item->description }}
                                                <hr>
                                            </td>
                                        </tr>
                                    
                                    @endforeach
                            @endforeach
                @endforeach
                    
            @else
                @if($filters['listOccurrences']=='true')
                    <tr>
                        <th style="width:4%; text-align:left;">ID</th>
                        <th style="width:18%;text-align:left;">Day</th>
                        <th style="width:20%; text-align:left;">Incident</th>
                        <th style="width:26%; text-align:left;">Location</th>
                        <th style="8%; font-size:0.6rem; text-align:center;">Victims</th>
                        <th style="8%; font-size:0.6rem; text-align:center;">Offenders</th>
                        <th style="8%; font-size:0.6rem; text-align:center;">Injured</th>
                        <th style="8%; font-size:0.6rem; text-align:center;">Deceased</th>
                    </tr> 
                    @foreach($val as $i => $item)
                    <tr>
                        <td style="width:4%;text-align:left;">{{ $item->id }}</td>
                        <td style="width:18%;text-align:left;">{{ \Carbon\Carbon::parse($item->date)->format('l') }} - {{substr($item->date ,8,2)}}</td>
                        <td style="width:20%; text-align:left;">{{$item->incident->name}}</td>
                        <td style="width:26%; text-align:left;">{{$item->location}}</td>
                        <td style="8%; font-size:0.6rem; text-align:center;">{{$item->victims}}</td>
                        <td style="8%; font-size:0.6rem; text-align:center;">{{$item->offenders}}</td>
                        <td style="8%; font-size:0.6rem; text-align:center;">{{$item->injured}}</td>
                        <td style="8%; font-size:0.6rem; text-align:center;">{{$item->deceased}}</td>
                    </tr>    
                    <tr>
                        <td colspan="8" style="padding-left:10px;">
                            <b>Description:</b><br>
                            {{$item->description}}
                            <hr>
                        </td>
                    </tr>           
                    @endforeach
                @endif
               
            @endif
        </table> 


        <table style="width:100%;">
            <tr>
                <th colspan='3'>
                    TOTALIZERS
                </th>
            </tr>
            <tr>
                <th style='background-color:white;'></th><th style='text-align:center;width:15%'>YEAR</th><th style='text-align:center;width:25%'>OCCURRENCES</th>
            </tr>

            @foreach($tot as $name => $year)
                <tr>
                     <td>

                    </td>
                    <td style='text-align:center;width:15%;'>
                        {{substr($year['date'],0,4)}}      
                    </td>
                    <td style='text-align:center;width:25%;'>
                        {{$year['total']}}      
                    </td>
                   
                </tr>
            @endforeach
            <tr>
                <td colspan='3'>
                    <hr>
                </td>
            </tr>
        </table>



    <style>
        table{
            font-size: 0.7rem;
        }
        table tr th{
            background-color: lightgray;
            text-transform: uppercase;
        }
        .year-head{
            padding-left:4px;
            background-color: grey;
        }
        .month-head{
            padding-left:8px;
            background-color: lightgrey;
        }
        .item-body b{
            margin-right:6px;
        }
        .item-body-description{
            padding:0 20px 10px 20px;
        }
    </style>
       
      

</body>
</html>
