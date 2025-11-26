<?php

namespace App\Http\Controllers;

use App\Models\Address;
use App\Models\Buyer;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\Seller;
use App\Models\Transaction;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class OrderController extends Controller
{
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

        $user = auth('api')->user();
        $buyer = Buyer::where('user_id', $user->id)->first();

        // // Start building the query with relationships
        $query = Order::where('buyer_id', $buyer->id)->with(['orderItem']);

        // Fetch users with pagination
        $orders = $query->orderBy('created_at', 'desc')
            ->orderBy('id', 'desc')
            ->skip($offset)
            ->take($perPage + 1) // Take one extra to check for next page
            ->get();

        // Check if there's a next page
        $hasNextPage = $orders->count() > $perPage;
        if ($hasNextPage) {
            $orders = $orders->slice(0, $perPage);
        }

        $formattedOrders = $orders->map(function ($order) {
            if (!empty($order->orderItem)) {           // null check
                foreach ($order->orderItem as $item) {
                    $item->attributes = json_decode($item->attributes, true);
                }
            }

            return $order;
        });


        // Return response with metadata
        return response()->json([
            'verified' => true,
            'status' => 'success',
            'data' => $formattedOrders,
            'metadata' => [
                'per_page' => (int) $perPage,
                'current_page' => $page,
                'has_next_page' => $hasNextPage,
                'from' => $offset + 1,
                'to' => $offset + $orders->count(),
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

    public function calculate($price, $quantity)
    {
        return $price * $quantity;
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $user = auth('api')->user();
        $buyer = Buyer::where('user_id', $user->id)->first();
        $address = Address::where('user_id', $user->id)->first();

        $request->validate([
            'payment_method' => 'required|in:card,cod,paypal,bank_transfer,wallet',
            'order_items' => 'required|array|min:1',
            'order_items.*.product_id' => 'required|exists:products,id',
            'order_items.*.seller_id' => 'required|exists:sellers,id',
            'order_items.*.quantity' => 'required|integer|min:1',
            'order_items.*.price' => 'required|numeric|min:0',
            'order_items.*.attributes' => 'required|array',
            'order_items.*.attributes.color' => 'nullable|array',
            'order_items.*.attributes.size' => 'nullable|array',
        ]);

        DB::beginTransaction();
        try {
            $totalAmount = collect($request->order_items)->sum(fn($i) => $i['price'] * $i['quantity']);
            $paymentStatus = $request->payment_method === 'cod' ? 'unpaid' : 'paid';

            $order = Order::create([
                'buyer_id' => $buyer->id,
                'status' => 'pending',
                'total_amount' => $totalAmount,
                'shipping_address_id' => $address->id,
                'payment_status' => $paymentStatus,
                'payment_method' => $request->payment_method,
            ]);

            if (in_array($request->payment_method, ['card', 'paypal', 'bank_transfer', 'wallet'])) {
                if ($buyer->balance < $totalAmount) {
                    DB::rollBack();
                    return response()->json([
                        'verified' => false,
                        'status' => 'error',
                        'message' => 'Insufficient wallet balance to complete this order.'
                    ], 400);
                }
            }

            foreach ($request->order_items as $item) {
                $product = Product::find($item['product_id']);

                if ($product->stock < $item['quantity']) {
                    DB::rollBack();
                    return response()->json([
                        'verified' => false,
                        'status' => 'error',
                        'message' => 'Insufficient stock for ' . $product->name,
                    ], 400);
                }

                $orderItem = OrderItem::create([
                    'order_id'   => $order->id,
                    'product_id' => $item['product_id'],
                    'seller_id'  => $item['seller_id'],
                    'quantity'   => $item['quantity'],
                    'price'      => $item['price'],
                    'sub_total'  => $item['price'] * $item['quantity'],
                    'attributes' => json_encode($item['attributes']),
                ]);

                DB::table('products')->where('id', $item['product_id'])->update([
                    'stock' => DB::raw("stock - {$item['quantity']}"),
                    'sale_count' => DB::raw("sale_count + {$item['quantity']}")
                ]);

                if (in_array($request->payment_method, ['card', 'paypal', 'bank_transfer', 'wallet'])) {
                    $amount = $item['price'] * $item['quantity'];


                    Transaction::create([
                        'buyer_id' => $buyer->id,
                        'seller_id' => $item['seller_id'],
                        'type' => 'credit',
                        'amount' => $amount,
                        'status' => 'completed',
                        'reference_id' => $orderItem->id,
                    ]);

                    Seller::where('id', $item['seller_id'])->increment('balance', $amount);
                }
            }

            if (in_array($request->payment_method, ['card', 'paypal', 'bank_transfer', 'wallet'])) {
                $buyer->decrement('balance', $totalAmount);
            }

            DB::commit();
            return response()->json([
                'verified' => true,
                'status' => 'success',
                'message' => 'Order successfully created.',
                'data' => $order,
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
        auth('api')->user();
        $order = Order::with(['orderItem',  'orderItem.product', 'orderItem.seller'])->findOrFail($id);
        if (!empty($order->orderItem)) {           // null check
            foreach ($order->orderItem as $item) {
                $item->attributes = json_decode($item->attributes, true);
            }
        }

        return response()->json([
            'verified' => true,
            'status' => 'success',
            'data' => $order,
        ], 200);
    }

    /**
     * cancel the order
     *
     *
     *
     */

    public function cancel(string $id)
    {
        $orders = Order::findOrFail($id);
        DB::beginTransaction();
        try {
            if (in_array($orders->status, ['processing', 'shipped', 'delivered'])) {
                return response()->json([
                    'verified' => false,
                    'status' => 'error',
                    'message' => 'This order can no longer be changed because it is already ' . $orders->status,
                ], 400);
            }
            $orders->update([
                'status' => 'canceled',
            ]);
            DB::commit();

            return response()->json([
                'verified' => true,
                'status' => 'success',
                'message' => 'Order Cancel successfully',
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
