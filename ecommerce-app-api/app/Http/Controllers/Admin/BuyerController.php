<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Service\FileService;
use App\Models\Buyer;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\Request;

class BuyerController extends Controller
{

    private $filerService;

    public function __construct(){
        $this->filerService = new FileService();
    }
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        // Get per_page from query parameter, restrict to 5, 15, 30
        $perPage = $request->query('per_page', 15);
        if (!in_array($perPage, [5, 15, 30])) {
            $perPage = 15;
        }
        $page = max(1, (int) $request->query('page', 1));
        $offset = ($page - 1) * $perPage;

        // // Start building the query with relationships
        $query = Buyer::with(['user']);

        // Fetch users with pagination
        $buyers = $query->orderBy('created_at', 'desc')
            ->orderBy('id', 'desc')
            ->skip($offset)
            ->take($perPage + 1) // Take one extra to check for next page
            ->get();

        // Check if there's a next page
        $hasNextPage = $buyers->count() > $perPage;
        if ($hasNextPage) {
            $buyers = $buyers->slice(0, $perPage);
        }

        // Format the users
        $formattedUsers = $buyers->map(function ($buyer) {
            $buyer->user->image = $this->filerService->appendBaseUrl($buyer->user->image);
            return $buyer;
        });

        // Return response with metadata
        return response()->json([
            'status' => 'success',
            'data' => $formattedUsers,
            'metadata' => [
                'per_page' => (int) $perPage,
                'current_page' => $page,
                'has_next_page' => $hasNextPage,
                'from' => $offset + 1,
                'to' => $offset + $buyers->count(),
            ]
        ], 200);
    }

    public function search(Request $request)
    {
        $perPage = (int) $request->query('per_page', 15);
        $page = max(1, (int) $request->query('page', 1));
        $offset = ($page - 1) * $perPage;

        $query = Buyer::with('user');

        if ($request->has('search')) {
            $search = $request->search;

            $query->whereHas('user', function ($q) use ($search) {
                $q->where('full_name', 'ILIKE', "%{$search}%")
                    ->orWhere('email', 'ILIKE', "%{$search}%");
            });
        }

        $buyers = $query->orderBy('created_at', 'desc')
            ->orderBy('id', 'desc')
            ->skip($offset)
            ->take($perPage + 1)
            ->get();

        $hasNextPage = $buyers->count() > $perPage;
        if ($hasNextPage) {
            $buyers = $buyers->slice(0, $perPage);
        }
        $formattedProducts = $buyers->map(function ($buyer) {
            return $buyer->load('user');
        });

        return response()->json([
            'status' => 'success',
            'data' => $formattedProducts,
            'metadata' => [
                'per_page' => (int) $perPage,
                'current_page' => $page,
                'has_next_page' => $hasNextPage,
                'from' => $offset + 1,
                'to' => $offset + $buyers->count(),
                'search_params' => [
                    'search' => $request->input('search', ''),
                ],
            ],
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
        $buyer = Buyer::with('user')->findOrFail($id);
        return response()->json([
            'verified' => true,
            'status' => 'success',
            'data' => $buyer,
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
