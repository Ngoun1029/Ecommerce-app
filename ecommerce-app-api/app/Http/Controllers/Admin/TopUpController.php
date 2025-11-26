<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Service\FileService;
use App\Models\TopUp;
use Illuminate\Http\Request;

class TopUpController extends Controller
{

    private $fileService;
    public function __construct(){
        $this->fileService = new FileService();
    }
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $perPage = $request->query('per_page', 15);
        $page = max(1, (int)$request->query('page', 1));
        $offset = ($page - 1) * $perPage;

        $topUps = TopUp::with(['user'])
            ->orderBy('created_at', 'desc')
            ->orderBy('id', 'desc')
            ->skip($offset)
            ->take($perPage + 1)
            ->get();

        $hasNextPage = $topUps->count() > $perPage;
        if ($hasNextPage) $topUps = $topUps->slice(0, $perPage);

        $formattedTopUps = $topUps->map(function ($review) {
            return $review;
        });

        return response()->json([
            'verified' => true,
            'status' => 'success',
            'data' => $formattedTopUps,
            'metadata' => [
                'per_page' => (int) $perPage,
                'current_page' => $page,
                'has_next_page' => $hasNextPage,
                'from' => $offset + 1,
                'to' => $offset + $topUps->count(),
            ]
        ], 200);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $topUps = TopUp::with(['user'])->findOrFail($id);
        $topUps->user->image = $this->fileService->appendBaseUrl($topUps->user->image);
        return response()->json([
            'verified' => true,
            'status' => 'success',
            'data' => $topUps,
        ], 200);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
