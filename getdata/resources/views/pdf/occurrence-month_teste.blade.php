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
        
        <div  style="margin: 20px 0px 10px 0;border-style:solid none none none;border-color:black; border-width:1px;">
            <h5 style="text-align:center;margin: 0;">{{ $data['title'] }}</h5>
            <h6 style="text-align:center;margin: 0;">{{ $data['subtitle'] }}</h6>
        </div>

        <table class="report-table">
            @if($filters['analyticalListing']=='true')     

                @foreach ($val as $ano => $anoGrupo)
                        <tr><td class="year-head" colspan="4">{{ $ano }}</td></tr>
                            @foreach ($anoGrupo as $mes => $mesGrupo)
                                <tr><td class="month-head" colspan="4">{{ $mes }}</td></tr>
                                    @foreach($mesGrupo as $i => $item)
                                        <tr>
                                            <td class="item-body" style="width:8%">{{ $item->id }}</td>
                                            <td class="item-body" style="width:20%"><b>Day</b>{{ \Carbon\Carbon::parse($item->date)->format('l') }} - {{substr($item->date ,8,2)}}</td>
                                            <td class="item-body" style="width:20%"><b>Incident</b>{{ $item->incident->name}}</td>
                                            <td class="item-body" ><b>Location</b>{{ $item->location }}</td>
                                        </tr>
                                        <tr>
                                            <td class="item-body-description" colspan="4">
                                                <b>Description</b><br>
                                                {{ $item->description }}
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
                        <th style="8%">Victims</th>
                        <th style="8%">Offenders</th>
                        <th style="8%">Injured</th>
                        <th style="8%">Deceased</th>
                    </tr> 
                    @foreach($val as $i => $item)
                    <tr>
                        <td style="width:4%;text-align:left;">{{ $item->id }}</td>
                        <td style="width:18%;text-align:left;">{{ \Carbon\Carbon::parse($item->date)->format('l') }} - {{substr($item->date ,8,2)}}</td>
                        <td style="width:20%; text-align:left;">{{$item->incident->name}}</td>
                        <td style="width:26%; text-align:left;">{{$item->location}}</td>
                        <td style="width:8%; text-align:left;">{{$item->victims}}</td>
                        <td style="width:8%; text-align:left;">{{$item->offenders}}</td>
                        <td style="width:8%; text-align:left;">{{$item->injured}}</td>
                        <td style="width:8%; text-align:left;">{{$item->deceased}}</td>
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
        <table class="report-table">
            <tr>
                <td>
                    <b>TOTALIZERS</b>
                </td>
            </tr>
        </table>

        {{$totalizer}}

      
<style>
    table.report-table tr th{
        background-color: lightgrey;
    }
 
    .report-table{
        width: 100%;
        font-size:0.7rem;
        border-spacing:0px;
        border-collapse: collapse;
    }
    
    .year-head{
        background-color:rgb(179, 181, 182);
        padding-left:4px;
        font-weight: bold;
        font-size: 1rem;
        text-transform: uppercase;
    }
    .month-head{
        padding-left:8px;
        background-color:rgb(212, 212, 212);
        font-weight: bold;
        font-size: 0.8rem;
        text-transform: uppercase;
    }
    .item-body{
        padding-left:10px;
        
        
        background-color:rgb(222, 226, 228);
    }
    .item-body-description{
        padding-left:10px;
    }
    b{
        padding-right:10px;
    }
    .tr-item{
        width: 80%;
    }
</style>
</body>
</html>
