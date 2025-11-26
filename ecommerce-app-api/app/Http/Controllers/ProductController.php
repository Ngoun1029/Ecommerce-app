<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Service\FileService;
use App\Models\Product;
use Illuminate\Http\Request;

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
    public function index(Request $request, $isCategory = false)
    {
        // Get per_page from query parameter, restrict to 5, 15, 30
        $perPage = $request->query('per_page', 15);
        if (!in_array($perPage, [5, 15, 30])) {
            $perPage = 15;
        }
        $page = max(1, (int) $request->query('page', 1));
        $offset = ($page - 1) * $perPage;

        // // Start building the query with relationships
        $query = Product::query();

        // Fetch users with pagination
        $products = $query->orderBy('created_at', 'desc')
            ->orderBy('id', 'desc')
            ->skip($offset)
            ->take($perPage + 1) // Take one extra to check for next page
            ->get();

        // Check if there's a next page
        $hasNextPage = $products->count() > $perPage;
        if ($hasNextPage) {
            $products = $products->slice(0, $perPage);
        }

        $formattedProducts = $products->map(fn($p) => $this->formatProduct($p, true));

        // Return response with metadata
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
        if (!in_array($perPage, [5, 15, 30])) {
            $perPage = 15;
        }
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

        if ($request->filled('category_id')) {
            $query->where('category_id', $request->category_id);
        }

        if ($request->filled('min_price')) {
            $query->where('price', '>=', $request->min_price);
        }

        if ($request->filled('max_price')) {
            $query->where('price', '<=', $request->max_price);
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
        $formattedProducts = $products->map(fn($p) => $this->formatProduct($p, true));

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
                    'category_id' => $request->input('category_id', ''),
                    'in_stock' => $request->input('in_stock', ''),
                    'min_price' => $request->input('min_price', ''),
                    'max_price' => $request->input('max_price', ''),
                ],
            ],
        ], 200);
    }

    public function topSaleTodayList(Request $request)
    {
        $perPage = $request->query('per_page', 15);
        if (!in_array($perPage, [5, 15, 30])) {
            $perPage = 15;
        }
        $page = max(1, (int) $request->query('page', 1));
        $offset = ($page - 1) * $perPage;

        // // Start building the query with relationships
        $query = Product::query();

        // Fetch users with pagination
        $topSaleTodays = $query->orderBy('created_at', 'desc')
            ->orderBy('top_today_sold', 'desc')
            ->skip($offset)
            ->take($perPage + 1) // Take one extra to check for next page
            ->get();

        $hasNextPage = $topSaleTodays->count() > $perPage;
        if ($hasNextPage) {
            $topSaleTodays = $topSaleTodays->slice(0, $perPage);
        }

        $formattedTopSaleTodays = $topSaleTodays->map(fn($p) => $this->formatProduct($p, true));


        return response()->json([
            'verified' => true,
            'status' => 'success',
            'data' => $formattedTopSaleTodays,
            'metadata' => [
                'per_page' => (int) $perPage,
                'current_page' => $page,
                'has_next_page' => $hasNextPage,
                'from' => $offset + 1,
                'to' => $offset + $topSaleTodays->count(),
            ]
        ]);
    }

    public function bestSellProductList(Request $request)
    {
        $perPage = $request->query('per_page', 15);
        if (!in_array($perPage, [5, 15, 30])) {
            $perPage = 15;
        }
        $page = max(1, (int) $request->query('page', 1));
        $offset = ($page - 1) * $perPage;

        // // Start building the query with relationships
        $query = Product::query();

        // Fetch users with pagination
        $bestSellProducts = $query->orderBy('created_at', 'desc')
            ->orderBy('top_monthly_sold', 'desc')
            ->skip($offset)
            ->take($perPage + 1) // Take one extra to check for next page
            ->get();

        $hasNextPage = $bestSellProducts->count() > $perPage;
        if ($hasNextPage) {
            $bestSellProducts = $bestSellProducts->slice(0, $perPage);
        }

        $formattedBestSellProducts = $bestSellProducts->map(fn($p) => $this->formatProduct($p));

        return response()->json([
            'verified' => true,
            'status' => 'success',
            'data' => $formattedBestSellProducts,
            'metadata' => [
                'per_page' => (int) $perPage,
                'current_page' => $page,
                'has_next_page' => $hasNextPage,
                'from' => $offset + 1,
                'to' => $offset + $bestSellProducts->count(),
            ]
        ]);
    }

    public function exploreOurProductList(Request $request)
    {
        $perPage = $request->query('per_page', 15);
        if (!in_array($perPage, [5, 15, 30])) {
            $perPage = 15;
        }
        $page = max(1, (int) $request->query('page', 1));
        $offset = ($page - 1) * $perPage;

        // // Start building the query with relationships
        $query = Product::query();

        // Fetch users with pagination
        $exploreOurProducts = $query->orderBy('created_at', 'desc')
            ->orderBy('sale_count', 'desc')
            ->skip($offset)
            ->take($perPage + 1) // Take one extra to check for next page
            ->get();

        $hasNextPage = $exploreOurProducts->count() > $perPage;
        if ($hasNextPage) {
            $exploreOurProducts = $exploreOurProducts->slice(0, $perPage);
        }

        $formattedExploreOurProducts = $exploreOurProducts->map(fn($p) => $this->formatProduct($p, true));

        return response()->json([
            'verified' => true,
            'status' => 'success',
            'data' => $formattedExploreOurProducts,
            'metadata' => [
                'per_page' => (int) $perPage,
                'current_page' => $page,
                'has_next_page' => $hasNextPage,
                'from' => $offset + 1,
                'to' => $offset + $exploreOurProducts->count(),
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
        //
    }

    /**
     * Display the specified resource.
     *
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function show(string $id)
    {
        $product = Product::with(['seller.user', 'category'])->findOrFail($id);
        return response()->json([
            'verified' => true,
            'status' => 'success',
            'data' => $this->formatProduct($product, false), // you can switch true/false depending on which fileService you want
        ]);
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

    protected function formatProduct($product, $singleImage = true)
    {
        // Optional: hide seller/user fields
        $seller = $product->seller ? $product->seller->makeHidden(['balance', 'status', 'rating']) : null;
        $seller->user->image = $this->fileService->appendBaseUrl($seller->user->image);
        if ($seller && $seller->relationLoaded('user') && $seller->user) {
            $seller->user->makeHidden(['dob', 'phone', 'email', 'email_verified_at', 'email_verify', 'status', 'role_id']);
        }

        // Choose which fileService method to use
        $image = $singleImage
            ? $this->fileService->multipleImageDisplaySingleImage($product->image) ?? []
            : $this->fileService->multipleDisplayUploadFile($product->image, 'products') ?? [];

        return [
            'id'            => $product->id,
            'name'          => $product->name,
            'seller_id'     => $product->seller_id,
            'seller'        => $seller ?? $product->seller,   // fallback
            'category_id'   => $product->category_id,
            'category'      => $product->category ?? null,
            'slug'          => $product->slug,
            'description'   => $product->description,
            'price'         => $product->price,
            'stock'         => $product->stock ?? null,
            'sale_price'    => $product->sale_price ?? null,
            'status'        => $product->status ?? null,
            'sale_count'    => $product->sale_count ?? 0,
            'review_count'  => $product->review_count ?? 0,
            'image'         => $image,
            'free_delivery' => $product->free_delivery,
            'delivery_fee'  => $product->delivery_fee,
            'in_stock'      => $product->in_stock,
            'badge'         => $product->badge,
            'attributes'    => $product->attributes ?? [],
            'created_at'    => $product->created_at instanceof \Carbon\Carbon
                ? $product->created_at->format('Y-m-d H:i:s')
                : $product->created_at,
            'updated_at'    => isset($product->updated_at) && $product->updated_at instanceof \Carbon\Carbon
                ? $product->updated_at->format('Y-m-d H:i:s')
                : $product->updated_at ?? null,
        ];
    }
}
