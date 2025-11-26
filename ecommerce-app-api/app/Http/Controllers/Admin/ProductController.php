<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Service\FileService;
use App\Models\Product;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ProductController extends Controller
{

    private $fileService;
    public function __construct()
    {
        $this->fileService = new FileService();
    }

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $perPage = $request->query('per_page', 15);
        if (!in_array($perPage, [5, 15, 30])) {
            $perPage = 15;
        }
        $page = max(1, (int) $request->query('page', 1));
        $offset = ($page - 1) * $perPage;

        $query = Product::with(['category', 'seller.user']);

        $products = $query->orderBy('created_at', 'desc')
            ->orderBy('id', 'desc')
            ->skip($offset)
            ->take($perPage + 1)
            ->get();

        $hasNextPage = $products->count() > $perPage;
        if ($hasNextPage) {
            $products = $products->slice(0, $perPage);
        }

        $formattedProducts = $products->map(function ($product) {
            $product->image = $this->fileService->multipleImageDisplaySingleImage($product->image) ?? [];
            return $product;
        });

        return response()->json([
            'verified' => true,
            'status' => 'success',
            'data' => $formattedProducts,
            'metadata' => [
                'per_page' => (int) $perPage,
                'current_page' => $page,
                'has_next_page' => $hasNextPage,
                'from' => $offset + 1,
                'to' => $offset + $products->count(),
            ]
        ], 200);
    }


    public function search(Request $request)
    {
        $perPage = $request->query('per_page', 15);
        $page = max(1, (int) $request->query('page', 1));
        $offset = ($page - 1) * $perPage;

        $query = Product::query();

        if ($request->filled('search')) {
            $search = $request->search;

            $query->where(function ($q) use ($search) {
                $q->where('name', 'LIKE', "%{$search}%")
                    ->orWhere('slug', 'LIKE', "%{$search}%")
                    ->orWhereHas('category', function ($cat) use ($search) {
                        $cat->where('name', 'LIKE', "%{$search}%");
                    });
            });
        }

        $products = $query->orderBy('created_at', 'desc')
            ->orderBy('id', 'desc')
            ->skip($offset)
            ->take($perPage + 1)
            ->get();

        // Check for next page and adjust
        $hasNextPage = $products->count() > $perPage;
        if ($hasNextPage) {
            $products = $products->slice(0, $perPage);
        }
        $formattedProducts = $products->map(function ($product) {
            $product->image = $this->fileService->multipleImageDisplaySingleImage($product->image) ?? [];
            return $product;
        });

        return response()->json([
            'status' => 'success',
            'data' => $formattedProducts,
            'metadata' => [
                'per_page' => (int) $perPage,
                'current_page' => $page,
                'has_next_page' => $hasNextPage,
                'from' => $offset + 1,
                'to' => $offset + $products->count(),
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
        $product = Product::with(['seller.user', 'category'])->findOrFail($id);
        $product->image = $this->fileService->multipleDisplayUploadFile($product->image, 'products') ?? [];
        return response()->json([
            'verified' => true,
            'status' => 'success',
            'data' => $product,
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
        $product = Product::findOrFail($id);


        DB::beginTransaction();

        try {
            // Get the badge from request, default to 'none'
            $badge = $request->input('badge', 'none');

            // Ensure the badge is one of the allowed enum values
            $allowedBadges = ['none', 'top_sale', 'best_selling', 'new_arrival'];
            if (!in_array($badge, $allowedBadges)) {
                return response()->json([
                    'verified' => false,
                    'status' => 'error',
                    'message' => 'Invalid badge value',
                ], 400);
            }

            // Update badge in a single query
            $product->update(['badge' => $badge]);

            DB::commit();

            return response()->json([
                'verified' => true,
                'status' => 'success',
                'message' => 'Product badge updated successfully',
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
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
