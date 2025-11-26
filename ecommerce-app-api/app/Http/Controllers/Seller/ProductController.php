<?php

namespace App\Http\Controllers\Seller;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Service\FileService;
use App\Models\Banner;
use App\Models\CartItems;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\Review;
use App\Models\Role;
use App\Models\Seller;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class ProductController extends Controller
{
    private $fileService;
    private $auth;
    public function __construct()
    {
        $this->fileService = new FileService();
        $this->auth = auth('api')->user();
    }

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        // Get per_page from query parameter, restrict to 5, 15, 30
        $perPage = $request->query('per_page', 15);
        // if (!in_array($perPage, [5, 15, 30])) {
        //     $perPage = 15;
        // }
        $page = max(1, (int) $request->query('page', 1));
        $offset = ($page - 1) * $perPage;
        $user = auth('api')->user();

        $seller = Seller::where('user_id', $user->id)->first();

        if (!$seller) {
            return response()->json([
                'verified' => false,
                'status' => 'error',
                'message' => 'forbidden',
            ], 401);
        }

        // // Start building the query with relationships
        $query = Product::with(['category', 'seller.user'])->where('seller_id', $this->auth->seller->id);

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

        // Format the users
        $formattedProducts = $products->map(function ($product) {
            $product->image = $this->fileService->multipleImageDisplaySingleImage($product->image);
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
            ]
        ], 200);
    }

    /**
     * Display a listing of the resource with search.
     */
    public function search(Request $request)
    {
        // Get pagination parameters
        $perPage = $request->query('per_page', 15);

        $page = max(1, (int) $request->query('page', 1));
        $offset = ($page - 1) * $perPage;

        $user = auth('api')->user();
        $seller = Seller::where('user_id', $user->id)->first();

        $query = Product::with(['category', 'user'])->where('seller_id', $seller->id);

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

        if ($request->filled('in_stock')) {
            $query->where('in_stock', $request->in_stock);
        }

        if ($request->filled('min_price')) {
            $query->where('price', '>=', $request->min_price);
        }

        if ($request->filled('max_price')) {
            $query->where('price', '<=', $request->max_price);
        }

        if ($request->filled('sale_count')) {
            $query->where('sale_count', $request->sale_count);
        }

        if ($request->filled('review_count')) {
            $query->where('review_count', $request->review_count);
        }

        $products = $query->orderBy('created_at', 'desc')->orderBy('id', 'desc')->skip($offset)->take($perPage + 1)->get();
        $hasNextPage = $products->count() > $perPage;
        if ($hasNextPage)  $products = $products->slice(0, $perPage);

        $formattedProducts = $products->map(function ($product) {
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
                'search' => $request->input('search', ''),
                'filter_param' => [
                    'category_id' => $request->input('category_id', ''),
                    'in_stock' => $request->input('in_stock', ''),
                    'min_price' => $request->input('min_price', ''),
                    'max_price' => $request->input('max_price', ''),
                ]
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
        $user = auth('api')->user();
        $seller = Seller::where('user_id', $user->id)->first();

        if (!$seller) return response()->json(['verified' => false, 'status' => 'error', 'message' => 'forbidden']);

        $request->validate([
            'category_id'   => 'required|integer',
            'name'          => 'required|string',
            'description'   => 'required|string',
            'price'         => 'required|decimal:0,2',
            'stock'         => 'required|integer',
            'sale_price'    => 'nullable|decimal:0,2',
            'status'        => 'required|string',
            'free_delivery' => 'required|boolean',
            'delivery_fee'  => 'nullable|decimal:0,2',
            'in_stock'      => 'required|boolean',
            'point' => 'required|numeric',
            'image'         => 'nullable',
            'image.*'       => 'file|mimes:jpg,jpeg,png,gif,mp4|max:20000',
            'color'   => 'nullable|array',
            'color.*' => 'string',
            'size'    => 'nullable|array',
            'size.*'  => 'string',
        ]);

        DB::beginTransaction();
        try {
            $product = Product::create([
                'category_id'   => $request->category_id,
                'seller_id'     => $seller->id,
                'name'          => $request->name,
                'slug'          => Str::slug($request->name),
                'description'   => $request->description,
                'price'         => $request->price,
                'stock'         => $request->stock,
                'sale_price'    => $request->sale_price,
                'status'        => $request->status,
                'sale_count'    => 0,
                'review_count'  => 0,
                'top_today_sold' => 0,
                'top_monthly_sold' => 0,
                'point' => $request->point,
                'image' => [],
                'free_delivery' => $request->free_delivery,
                'delivery_fee'  => $request->delivery_fee,
                'in_stock'      => $request->in_stock,
                'badge'         => 'none',
                'attributes'    => [
                    'color' => $request->color ?? [],
                    'size'  => $request->size ?? [],
                ],
            ]);

            $images = $this->fileService->multipleUploadFile($request, 'image', 'products', $seller->user->id);
            $product->update(['image' => $images]);

            DB::commit();
            return response()->json([
                'verified' => true,
                'status'   => 'success',
                'message'  => 'Product created successfully',
                'data'     => $product,
            ], 201);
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
        $products = Product::with(['category'])->findOrFail($id);
        $products->image = $this->fileService->multipleDisplayUploadFile($products->image, 'products') ?? [];
        return response()->json([
            'verified' => true,
            'status' => 'success',
            'data' => $products
        ], 200);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        $product = Product::findOrFail($id);
        return response()->json([
            'verified' => true,
            'status' => 'success',
            'data' => $product,
        ], 200);
    }

    /**
     * Update the specified resource in storage.
     */

    public function update(Request $request, string $id)
    {
        $user = auth('api')->user();
        $seller = Seller::where('user_id', $user->id)->first();
        if (!$seller) {
            return response()->json(['verified' => false, 'status' => 'error', 'message' => 'forbidden'], 403);
        }

        $product = Product::where('seller_id', $seller->id)
            ->where('id', $id)
            ->first();

        if (!$product) {
            return response()->json(['verified' => false, 'status' => 'error', 'message' => 'not found'], 404);
        }

        $validated = $request->validate([
            'category_id'       => 'required|integer',
            'seller_id'         => 'required|integer',
            'name'              => 'required|string',
            'slug'              => 'required|string',
            'description'       => 'required|string',
            'price'             => 'required|decimal:0,2',
            'stock'             => 'required|integer',
            'sale_price'        => 'nullable|decimal:0,2',
            'status'            => 'required|string',
            'sale_count'        => 'required|integer',
            'review_count'      => 'required|integer',
            'image'             => 'required|array',
            'top_today_sold'    => 'required|integer',
            'top_monthly_sold'  => 'required|integer',
            'free_delivery'     => 'required|boolean',
            'delivery_fee'      => 'nullable|decimal:0,2',
            'in_stock'          => 'required|boolean',
            'point'             => 'required|integer',
            'badge'             => 'required|string',
            'attributes'        => 'required|array',
        ]);

        DB::beginTransaction();
        try {
            $product->update($validated);

            DB::commit();
            return response()->json([
                'verified' => true,
                'status' => 'success',
                'message' => 'Update successfully',
                'data' => $product->fresh(),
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
     * Update the specified resource in storage.
     */
    public function updateAttribute(Request $request, string $id)
    {
        $request->validate([
            'old_color' => 'nullable|array',
            'old_size'  => 'nullable|array',
            'color'     => 'nullable|array',
            'size'      => 'nullable|array',
        ]);

        $product = Product::findOrFail($id);

        DB::beginTransaction();
        try {
            $attributes = $product->attributes;

            // If somehow still a string in DB, decode it
            if (is_string($attributes)) {
                $attributes = json_decode($attributes, true) ?: [];
            }

            $attributes['color'] = $attributes['color'] ?? [];
            $attributes['size']  = $attributes['size'] ?? [];

            // Remove old values
            if ($request->filled('old_color')) {
                $attributes['color'] = array_values(array_diff($attributes['color'], $request->old_color));
            }

            if ($request->filled('old_size')) {
                $attributes['size'] = array_values(array_diff($attributes['size'], $request->old_size));
            }

            // Add new values
            if ($request->filled('color')) {
                $attributes['color'] = array_values(array_unique(array_merge($attributes['color'], $request->color)));
            }

            if ($request->filled('size')) {
                $attributes['size'] = array_values(array_unique(array_merge($attributes['size'], $request->size)));
            }

            $product->attributes = $attributes;
            $product->save();

            DB::commit();

            return response()->json([
                'verified' => true,
                'status'   => 'success',
                'message'  => 'Attributes updated successfully',
                'data'     => $attributes, // return updated arrays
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
     * Update the specified resource in storage.
     */
    public function updateImage(Request $request, string $id)
    {
        $seller = Seller::where('user_id', $this->auth->id)->first();
        $request->validate([
            'image'         => 'nullable',
            'image.*'       => 'file|mimes:jpg,jpeg,png,gif,mp4|max:20000',
            'current_image' => 'nullable|array',
        ]);

        $product = Product::findOrFail($id);

        try {
            $existingImages = is_array($product->image)
                ? $product->image
                : json_decode($product->image, true);

            if (!is_array($existingImages)) {
                $existingImages = [];
            }

            // remove selected images by key
            if ($request->filled('current_image')) {
                foreach ($request->current_image as $imageKey) {
                    if (isset($existingImages[$imageKey])) {
                        $filePath = public_path($existingImages[$imageKey]);
                        // Check and delete from S3
                        if (Storage::disk('s3')->exists($filePath)) {
                            Storage::disk('s3')->delete($filePath);
                        }
                        unset($existingImages[$imageKey]);
                    }
                }
            }

            $product->update(['image' => $existingImages]);

            if ($request->hasFile('image')) {
                $images = $this->fileService->multipleUploadFile($request, 'image', 'products', $seller->user->id);
                $existingImages = array_merge($existingImages, $images);
                $product->update(['image' => $existingImages]);
            }

            return response()->json([
                'verified' => true,
                'status'   => 'success',
                'message'  => 'Images updated successfully',
            ], 200);
        } catch (Exception $e) {
            return response()->json([
                'verified' => false,
                'status'   => 'error',
                'message'  => Str::limit($e->getMessage(), 150, '...')
            ]);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $user = auth('api')->user();

        $seller = Seller::where('user_id', $user->id)->first();
        if (!$seller) return response()->json(['verified' => false, 'status' => 'error', 'message' => 'forbidden'], 403);

        $product = Product::where('seller_id', $seller->id)->first();
        if (!$product) return response()->json(['verified' => false, 'status' => 'error', 'message' => 'not found'], 404);

        $bannerRelationalWithProducts = Banner::where('product_id', $product->id)->first();
        $cartItemRelationalWithProducts = CartItems::where('product_id', $product->id)->first();
        $orderItemRelationalWithProducts = OrderItem::where('product_id', $product->id)->first();
        $reviewItemRelationalWithProducts = Review::where('product_id', $product->id)->first();

        DB::beginTransaction();
        try {
            if (!empty($product->image)) {
                foreach ($product->image as $storedPath) {
                    if (Storage::disk('s3')->exists($storedPath)) {
                        Storage::disk('s3')->delete($storedPath);
                    }
                }
            }
            if ($bannerRelationalWithProducts) {
                $bannerRelationalWithProducts->update(['product_id' => 0]);
            }
            if ($cartItemRelationalWithProducts) {
                $cartItemRelationalWithProducts->update(['product_id' => 0]);
            }
            if ($orderItemRelationalWithProducts) {
                $orderItemRelationalWithProducts->update(['product_id' => 0]);
            }
            if ($reviewItemRelationalWithProducts) {
                $reviewItemRelationalWithProducts->update(['product_id' => 0]);
            }


            $product->delete();
            DB::commit();
            return response()->json([
                'verified' => true,
                'status' => 'success',
                'message' => 'Product Delete Successfully',
            ], 200);
        } catch (Exception $e) {
            DB::rollBack();
            return response()->json([
                'verified' => false,
                'status' => 'error',
                'message' => $e->getMessage(),
            ], 500);
        }
    }
}
