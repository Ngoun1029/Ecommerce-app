<?php

namespace App\Http\Controllers;

use App\Models\Wishlist;
use Exception;
use GuzzleHttp\Promise\Create;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class WishlistController extends Controller
{
    private $auth;
    public function __construct()
    {
        $this->auth = auth('api')->user();
    }
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $perPage = $request->query('per_page', 15);
        $page = max(1, (int)$request->query('page', 1));
        $offset = ($page - 1) * $perPage;

        $wishlists = Wishlist::where('user_id', $this->auth->id)->with(['product'])
            ->orderBy('created_at', 'desc')
            ->orderBy('id', 'desc')
            ->skip($offset)
            ->take($perPage + 1) // Take one extra to check for next page
            ->get();

        $hasNextPage = $wishlists->count() > $perPage;
        if ($hasNextPage) $wishlists = $wishlists->slice(0, $perPage);

        $formattedWishlists = $wishlists->map(function ($wishlist) {
            return $wishlist;
        });

        return response()->json([
            'verified' => true,
            'status' => 'success',
            'data' => $formattedWishlists,
            'metadata' => [
                'per_page' => (int) $perPage,
                'current_page' => $page,
                'has_next_page' => $hasNextPage,
                'from' => $offset + 1,
                'to' => $offset + $wishlists->count(),
            ]
        ]);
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
     *
     * @return  \Illuminate\Http\JsonResponse
     */
    public function store(Request $request)
    {
        $request->validate([
            'product_id' => 'required|integer',
        ]);
        DB::beginTransaction();
        try {
            Wishlist::create([
                'user_id' => $this->auth->id,
                'product_id' => $request->product_id,
            ]);
            DB::commit();
            return response()->json([
                'verified' => true,
                'status' => 'success',
                'message' => 'add to wishlist',
            ], 200);
        } catch (Exception $e) {
            DB::rollBack();
            return response()->json([
                'verified' => false,
                'status' => 'error',
                'message' => Str::limit($e->getMessage(), 150, '...'),
            ], 500);
        }
    }

    /**
     * Display the specified resource.
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function show(string $id)
    {
        return response()->json([
            'verified' => true,
            'status' => 'success',
            'data' => Wishlist::findOrFail($id)->load(['product']),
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
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function destroy(string $id)
    {
        $wishlists = Wishlist::findOrFail($id)->where('user_id', $this->auth->id);
        $wishlists->delete();
        return response()->json([
            'verified' => true,
            'status' => 'success',
            'message' => 'remove from wishlist',
        ], 200);
    }
}
