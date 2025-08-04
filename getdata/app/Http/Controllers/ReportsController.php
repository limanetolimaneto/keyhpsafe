<?php

namespace App\Http\Controllers;

use App\Models\Report;
use Illuminate\Http\Request;
use Barryvdh\DomPDF\Facade\Pdf;
use Symfony\Component\HttpFoundation\Response;
use App\Models\Occurrence;
use App\Http\Controllers\UsersController as userStatic;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class ReportsController extends Controller
{
    /**
     * Display a listing of the resource.
     *
     * @return \Illuminate\Http\Response
     */
    public function index(Request $request)
    {
        
        $resp = Report::on('tenant')->where('id',1)->first();
        return response()->json([
            'message' => 'Reports listed successfully',
            'content' => $resp,
            // 'user' => $user
        ]);
    }


    // public function occurrenceMonth(Request $request){
    //     $data = $request->input('header');
    //     $filters = $request->input('filters');
    //     $occurrences = Occurrence::with('incident')->select('id', 'date', 'location', 'description','notes', 'incident_id','victim','offender', 'injured','deceased');
        
    //     if($filters['showFull']=='full'){
    //         $occurrences->whereMonth('date', intval($filters['fullMonthId']));
    //     }
    //     if($filters['showFull']=='range'){
    //         $occurrences->where('date','>=', Carbon::parse($filters['dateFrom']));
    //         $occurrences->where('date','<=', Carbon::parse($filters['dateTo']));
    //     }
        
    //     $total = $occurrences;
        
    //     if($filters['analyticalListing']=='true'){
    //         $results = $occurrences->orderBy('date')->get();
    //         $groupYear = $results->groupBy(function($item){
    //             return Carbon::parse($item->date)->format('Y'); 
    //         });
    //         $groupMonth = $groupYear->map(function($item){
    //             return $item->groupBy(function($linha){
    //                 return Carbon::parse($linha->date)->format('F');
    //             });
    //         });       
    //         $content = $groupMonth;
    //     }else{
    //         $content = $occurrences->get();
    //     }

    //     if($filters['totalizer']==='date'){
    //         $totalizer = $total->select($filters['totalizer'], DB::raw('count(*) as total'))->groupBy($filters['totalizer'])->get();
    //     }else if($filters['totalizer'] === 'incident'){
    //         $totalizer = $total->join('incidents', 'occurrences.incident_id', '=', 'incidents.id')
    //                                 ->select('incidents.name as incident', DB::raw('count(*) as total'))
    //                                 ->groupBy('incidents.name')->get();
    //     }else if($filters['totalizer']==='location'){
    //         $totalizer = $total->select($filters['totalizer'], DB::raw('count(*) as total'))->groupBy($filters['totalizer'])->get();
    //     }
        
    //     $pdf = Pdf::loadView('pdf.occurrence-month_teste', ['data' => $data,'filters'=>$filters, 'val' => $content, 'totalizer' => $total]);
    //     return response($pdf->output(), 200)
    //     ->header('Content-Type', 'application/pdf')
    //     ->header('Content-Disposition', 'inline; filename="relatorio.pdf"');
    // }

    public function occurrenceMonth(Request $request){
        $userResp = userStatic::getUserDefault($request->user()->id);
        $data = $request->input('header');
        $filters = $request->input('filters');

        $query = Occurrence::query();

        if($filters['showFull']=='full'){
            $query->whereMonth('date', intval($filters['fullMonthId']));
        }
        if($filters['showFull']=='range'){
            $query->where('date','>=', Carbon::parse($filters['dateFrom']));
            $query->where('date','<=', Carbon::parse($filters['dateTo']));
        }
        $totalizer = clone $query;
        if($filters['totalizer']==='date'){
            $total  = $totalizer->select('date', DB::raw('count(*) as total'))->groupBy('date')->get();
        }
        if($filters['totalizer']==='location'){
            $total  = $totalizer->select('location', DB::raw('count(*) as total'))->groupBy('location')->get();
        }
        if($filters['totalizer']==='incident'){
            $total  = $totalizer->with('incident')->select('incident_id', DB::raw('count(*) as total'))->groupBy('incident_id')->get();
        }

        $result = $query->orderBy('date')->get();

        if($filters['analyticalListing']=='true'){
            $groupYear = $result->groupBy(function($item){
                return Carbon::parse($item->date)->format('Y');
            });
            $groupMonth = $groupYear->map(function($linha){
                return $linha->groupBy(function($item){
                    return Carbon::parse($item->date)->format('F');
                });
            });
            $content = $groupMonth;
        }else{
            $content = $result;
        }


        $pdf = Pdf::loadView('pdf.occurrence-month', ['data' => $data,'filters'=>$filters, 'val' => $content, 'tot' => $total]);
        return response($pdf->output(), 200)
        ->header('Content-Type', 'application/pdf')
        ->header('Content-Disposition', 'inline; filename="relatorio.pdf"');
        
        
        // @foreach($totalizer as $tot)
        //  {{ $tot['date'] }}
        // @endforeach



        // <br><br><br>
        // @foreach($val as $va)
        //  {{ $va['date'] }}
        // @endforeach

    }



    /**
     * Show the form for creating a new resource.
     *
     * @return \Illuminate\Http\Response
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\Response
     */
    public function store(Request $request)
    {
        //
    }

    /**
     * Display the specified resource.
     *
     * @param  \App\Models\Report  $report
     * @return \Illuminate\Http\Response
     */
    public function show(Report $report)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     *
     * @param  \App\Models\Report  $report
     * @return \Illuminate\Http\Response
     */
    public function edit(Report $report)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \App\Models\Report  $report
     * @return \Illuminate\Http\Response
     */
    public function update(Request $request, $id)
    {
        $report = Report::on('tenant')->where('id',$id);
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'header' => 'required|string|max:255',
            'title' => 'required|string|max:255',
            'subtitle' => 'required|string|max:255',
            'info1' => 'required|string|max:255',
            'info2' => 'required|string|max:255',
        ]);
        $report->update($validated);
        return response()->json([
            'content' => 'Report updated successfully',
            'message' => $validated,
            // 'user' => $user
        ]);
    }

    /**
     * Remove the specified resource from storage.
     *
     * @param  \App\Models\Report  $report
     * @return \Illuminate\Http\Response
     */
    public function destroy(Report $report)
    {
        //
    }
}
