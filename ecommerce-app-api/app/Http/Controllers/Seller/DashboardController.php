<?php

namespace App\Http\Controllers\Seller;

use App\Http\Controllers\Controller;
use App\Models\OrderItem;
use App\Models\Product;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{

    public function dashboard()
    {
        $seller = auth('api')->user()->seller;
        if (!$seller) {
            return response()->json([
                'verified' => false,
                'status' => 'error',
                'message' => 'forbidden'
            ], 403);
        }

        $sellerId = $seller->id;
        $today = Carbon::today();
        $startOfWeek = Carbon::now()->startOfWeek();
        $endOfWeek = Carbon::now()->endOfWeek();

        /** ─── Totals ─── */
        $totalProducts = Product::where('seller_id', $sellerId)->count();

        $totalOrders = OrderItem::where('seller_id', $sellerId)
            ->distinct('order_id')->count('order_id');

        $totalRevenue = OrderItem::where('seller_id', $sellerId)
            ->sum('sub_total');

        /** ─── Daily ─── */
        $todayOrders = OrderItem::where('seller_id', $sellerId)
            ->whereDate('created_at', $today)
            ->distinct('order_id')->count('order_id');

        $todayRevenue = OrderItem::where('seller_id', $sellerId)
            ->whereDate('created_at', $today)
            ->sum('sub_total');

        /** ─── Weekly ─── */
        $weeklyOrders = OrderItem::where('seller_id', $sellerId)
            ->whereBetween('created_at', [$startOfWeek, $endOfWeek])
            ->distinct('order_id')->count('order_id');

        $weeklyRevenue = OrderItem::where('seller_id', $sellerId)
            ->whereBetween('created_at', [$startOfWeek, $endOfWeek])
            ->sum('sub_total');

        /** ─── Top Selling Products ─── */

        // Today’s top 5
        $todayTopProducts = OrderItem::select('product_id', DB::raw('SUM(quantity) as total_qty'), DB::raw('SUM(sub_total) as total_sales'))
            ->where('seller_id', $sellerId)
            ->whereDate('created_at', $today)
            ->groupBy('product_id')
            ->orderByDesc('total_qty')
            ->with('product:id,name,image,price,sale_price')
            ->take(5)
            ->get();

        // Weekly top 5
        $weeklyTopProducts = OrderItem::select('product_id', DB::raw('SUM(quantity) as total_qty'), DB::raw('SUM(sub_total) as total_sales'))
            ->where('seller_id', $sellerId)
            ->whereBetween('created_at', [$startOfWeek, $endOfWeek])
            ->groupBy('product_id')
            ->orderByDesc('total_qty')
            ->with('product:id,name,image,price,sale_price')
            ->take(5)
            ->get();

        // All-time best selling product
        $bestProduct = OrderItem::select('product_id', DB::raw('SUM(quantity) as total_qty'))
            ->where('seller_id', $sellerId)
            ->groupBy('product_id')
            ->orderByDesc('total_qty')
            ->with('product:id,name,image,price,sale_price')
            ->first();

        return response()->json([
            'verified' => true,
            'status' => 'success',
            'data' => [
                'totals' => [
                    'products' => $totalProducts,
                    'orders' => $totalOrders,
                    'revenue' => $totalRevenue,
                ],
                'daily' => [
                    'orders' => $todayOrders,
                    'revenue' => $todayRevenue,
                ],
                'weekly' => [
                    'orders' => $weeklyOrders,
                    'revenue' => $weeklyRevenue,
                ],
                'today_top_products' => $todayTopProducts,
                'weekly_top_products' => $weeklyTopProducts,
                'best_selling_product' => $bestProduct,
            ],
        ]);
    }

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        //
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
