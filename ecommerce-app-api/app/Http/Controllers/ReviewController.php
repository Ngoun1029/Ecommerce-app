<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Review;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ReviewController extends Controller
{
    private $auth;
    public function __construct()
    {
        $this->auth = auth('api')->user();
    }
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request, string $productId)
    {
        $perPage = $request->query('per_page', 15);
        $page = max(1, (int)$request->query('page', 1));
        $offset = ($page - 1) * $perPage;

        $reviews = Review::where('product_id', $productId)
            ->with(['user', 'product'])
            ->orderBy('created_at', 'desc')
            ->orderBy('id', 'desc')
            ->skip($offset)
            ->take($perPage + 1) // Take one extra to check for next page
            ->get();

        $hasNextPage = $reviews->count() > $perPage;
        if ($hasNextPage) $reviews = $reviews->slice(0, $perPage);

        $formattedReview = $reviews->map(function ($review) {
            return $review;
        });

        return response()->json([
            'verified' => true,
            'status' => 'success',
            'data' => $formattedReview,
            'metadata' => [
                'per_page' => (int) $perPage,
                'current_page' => $page,
                'has_next_page' => $hasNextPage,
                'from' => $offset + 1,
                'to' => $offset + $reviews->count(),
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
     */
    public function store(Request $request)
    {
        $request->validate([
            'product_id' => 'required|integer',
            'rating' => 'required|integer',
            'comment' => 'required|string',
        ]);

        $products = Product::findOrFail($request->product_id);

        DB::beginTransaction();
        try {

            Review::create([
                'product_id' => $request->product_id,
                'user_id' => $this->auth->id,
                'rating' => $request->rating,
                'comment' => $request->comment,
            ]);

            $products->increment('review_count');

            DB::commit();
            return response()->json([
                'verified' => true,
                'status' => 'success',
                'message' => 'review send',
            ], 200);
        } catch (Exception $e) {
            DB::rollBack();
            return response()->json([
                'verified' => false,
                'status'   => 'error',
                'message'  => Str::limit($e->getMessage(), 150, '...'),
            ], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        return response()->json([
            'verified' => true,
            'status' => 'success',
            'data' => Review::findOrFail($id),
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
        $request->validate([
            'comment' => 'required|string',
        ]);

        $review = Review::findOrFail($id)->where('user_id', $this->auth->id);

        DB::beginTransaction();
        try {

            $review->update([
                'comment' => $request->comment,
            ]);

            DB::commit();

            return response()->json([
                'verified' => true,
                'status' => 'success',
                'message' => 'review update',
            ], 200);
        } catch (Exception $e) {
            DB::rollBack();
            return response()->json([
                'verified' => false,
                'status'   => 'error',
                'message'  => Str::limit($e->getMessage(), 150, '...'),
            ], 500);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $review = Review::findOrFail($id)->where('user_id', $this->auth->id);
        $review->delete();
        return response()->json([
            'verified' => true,
            'status' => 'success',
            'message' => 'review remove',
        ], 200);
    }
}
