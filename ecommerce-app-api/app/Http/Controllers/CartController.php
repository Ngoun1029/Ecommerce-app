<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Service\FileService;
use App\Models\CartItems;
use App\Models\Product;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;


class CartController extends Controller
{

    private $fileService;

    public function __construct()
    {
        $this->fileService = new FileService();
    }

    /**
     * Display a listing of the resource.
     *
     * @param Request $request
     *
     * @return \Illuminate\Http\JsonResponse
     *
     */
    public function index(Request $request)
    {

        $perPage = $request->query('per_page', 15);
        $page = max(1, (int) $request->query('page', 1));
        $offset = ($page - 1) * $perPage;

        $carts = CartItems::where('user_id', auth('api')->id())->with(['product'])->orderBy('created_at', 'desc')->skip($offset)->take($perPage + 1)->get();

        $hasNextPage = $carts->count() > $perPage;
        if ($hasNextPage) $carts = $carts->slice(0, $perPage);
        $formattedCarts = $carts->map(function ($cart) {
            $cart->product->image = $this->fileService->multipleImageDisplaySingleImage($cart->product->image);
            $cart->subTotal = (double) $cart->product->sale_price * $cart->quantity;
            return $cart;
        });

        return response()->json([
            'verified' => true,
            'status' => 'success',
            'data' => $formattedCarts,
            'metadata' => [
                'per_page' => (int) $perPage,
                'current_page' => $page,
                'has_next_page' => $hasNextPage,
                'from' => $offset + 1,
                'to' => $offset + $carts->count(),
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
     *
     * @param Request $request
     *
     * @return \Illuminate\Http\JsonResponse
     *
     */
    public function store(Request $request)
    {
        $user = auth('api')->user();
        $request->validate([
            'product_id' => 'required|exists:products,id',
            'quantity' => 'required|integer|min:1',
        ]);
        DB::beginTransaction();
        try {
            $cart = CartItems::create([
                'user_id' => $user->id,
                'product_id' => $request->product_id,
                'quantity' => $request->quantity,
            ]);
            DB::commit();
            return response()->json([
                'verified' => true,
                'status' => 'success',
                'message' => 'Add to cart',
                'data' => $cart,
            ], 201);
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
     */
    public function show(string $id)
    {
        //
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
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function update(Request $request, string $id)
    {
        $carts = CartItems::findOrFail($id);

        $request->validate([
            'quantity' => 'required|numeric',
        ]);
        DB::beginTransaction();
        try {
            $carts->update(['quantity' => $request->input('quantity')]);
            DB::commit();
            return response()->json([
                'verified' => true,
                'status' => 'success',
                'message' => 'cart updated',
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
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function destroy(string $id)
    {
        $carts = CartItems::findOrFail($id);
        $carts->delete();
        return response()->json([
            'verified' => true,
            'status' => 'success',
            'message' => 'cart removed',
        ], 200);
    }
}
