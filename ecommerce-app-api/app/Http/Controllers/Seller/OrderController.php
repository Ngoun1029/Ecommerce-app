<?php

namespace App\Http\Controllers\Seller;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Seller;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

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
        $seller = Seller::where('user_id', $user->id)->first();

        // // Start building the query with relationships
        $query = OrderItem::where('seller_id', $seller->id);

        // Fetch users with pagination
        $orderItems = $query->orderBy('created_at', 'desc')
            ->orderBy('id', 'desc')
            ->skip($offset)
            ->take($perPage + 1) // Take one extra to check for next page
            ->get();

        // Check if there's a next page
        $hasNextPage = $orderItems->count() > $perPage;
        if ($hasNextPage) {
            $orderItems = $orderItems->slice(0, $perPage);
        }

        $formattedOrderItems = $orderItems->map(function ($orderItem) {
            return $orderItem->load(['order', 'order.buyer.user',  'order.address', 'product']);
        });

        // Return response with metadata
        return response()->json([
            'verified' => true,
            'status' => 'success',
            'data' => $formattedOrderItems,
            'metadata' => [
                'per_page' => (int) $perPage,
                'current_page' => $page,
                'has_next_page' => $hasNextPage,
                'from' => $offset + 1,
                'to' => $offset + $orderItems->count(),
            ]
        ], 200);
    }

    public function search(Request $request)
    {
        $perPage = $request->query('per_page', 15);
        $page = max(1, (int) $request->query('page', 1));
        $offset = ($page - 1) * $perPage;

        $user = auth('api')->user();
        $seller = Seller::where('user_id', $user->id)->first();
        $query = OrderItem::where('seller_id', $seller->id);

        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function ($q1) use ($search) {
                $q1->whereHas('order', function ($q2) use ($search) {
                    $q2->whereHas('buyer', function ($q3) use ($search) {
                        $q3->whereHas('user', function ($q4) use ($search) {
                            $q4->where('full_name', 'like', "%$search%")
                                ->orWhere('email', 'like', "%$search%")
                                ->orWhere('phone', 'like', "%$search%");
                        });
                    });
                })->orWhereHas('product', function ($q5) use ($search) {
                    $q5->where('name', 'like', "%$search%");
                });
            });
        }

        $orderItems = $query->orderBy('created_at', 'desc')
            ->orderBy('id', 'desc')
            ->skip($offset)
            ->take($perPage + 1) // Take one extra to check for next page
            ->get();

        $hasNextPage = $orderItems->count() > $perPage;
        if ($hasNextPage) {
            $orderItems = $orderItems->slice(0, $perPage);
        }
        $formattedOrderItems = $orderItems->map(function ($orderItem) {
            return $orderItem->load(['order', 'order.buyer.user',  'order.address', 'product']);
        });


        return response()->json([
            'verified' => true,
            'status' => 'success',
            'data' => $formattedOrderItems,
            'metadata' => [
                'per_page' => (int) $perPage,
                'current_page' => $page,
                'has_next_page' => $hasNextPage,
                'from' => $offset + 1,
                'to' => $offset + $orderItems->count(),
                'search_param' => [
                    'search' => $request->input('search', ''),
                ]
            ]
        ], 200);
    }

    public function orderGraph()
    {
        $seller = auth('api')->user()->seller;

        if (!$seller) {
            return response()->json([
                'verified' => false,
                'status' => 'error',
                'message' => 'Forbidden'
            ], 403);
        }

        $sellerId = $seller->id;

        /** ─── Daily Orders (Last 7 Days) ─── */
        $dailyOrders = OrderItem::select(
            DB::raw('DATE(created_at) as date'),
            DB::raw('COUNT(*) as order_count'),
            DB::raw('SUM(sub_total) as revenue')
        )
            ->where('seller_id', $sellerId)
            ->whereBetween('created_at', [Carbon::now()->subDays(6), Carbon::now()])
            ->groupBy('date')
            ->orderBy('date', 'asc')
            ->get();

        /** ─── Weekly Orders (Last 4 Weeks) ─── */
        $weeklyOrders = OrderItem::select(
            DB::raw('DATE_TRUNC(\'week\', created_at)::date as week_start'),
            DB::raw('COUNT(*) as order_count'),
            DB::raw('SUM(sub_total) as revenue')
        )
            ->where('seller_id', $sellerId)
            ->whereBetween('created_at', [Carbon::now()->subWeeks(3), Carbon::now()])
            ->groupBy('week_start')
            ->orderBy('week_start', 'asc')
            ->get();

        /** ─── Monthly Orders (Last 6 Months) ─── */
        $monthlyOrders = OrderItem::select(
            DB::raw('DATE_TRUNC(\'month\', created_at)::date as month_start'),
            DB::raw('COUNT(*) as order_count'),
            DB::raw('SUM(sub_total) as revenue')
        )
            ->where('seller_id', $sellerId)
            ->whereBetween('created_at', [Carbon::now()->subMonths(5), Carbon::now()])
            ->groupBy('month_start')
            ->orderBy('month_start', 'asc')
            ->get();

        return response()->json([
            'verified' => true,
            'status' => 'success',
            'data' => [
                'daily' => $dailyOrders,
                'weekly' => $weeklyOrders,
                'monthly' => $monthlyOrders,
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
        $orderItem = OrderItem::with(['order', 'product', 'order.buyer.user'])->findOrFail($id);
        return response()->json([
            'verified' => true,
            'status' => 'success',
            'data' => $orderItem,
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
