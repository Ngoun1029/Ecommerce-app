<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Service\FileService;
use App\Models\Order;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class OrderController extends Controller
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
        // Get per_page from query parameter, restrict to 5, 15, 30
        $perPage = $request->query('per_page', 15);
        if (!in_array($perPage, [5, 15, 30])) {
            $perPage = 15;
        }
        $page = max(1, (int) $request->query('page', 1));
        $offset = ($page - 1) * $perPage;

        $query = Order::with(['orderItem', 'buyer.user', 'address']);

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

    public function search(Request $request)
    {
        $perPage = $request->query('per_page', 15);
        $page = max(1, (int) $request->query('page', 1));
        $offset = ($page - 1) * $perPage;

        $query = Order::query();
        if ($request->has('search')) {
            $search = $request->search;

            $query->where(function ($q) use ($search) {
                $q->whereHas('buyer', function ($q) use ($search) {
                    $q->whereHas('user', function ($q) use ($search) {
                        $q->where('name', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%");
                    });
                })->orWhere('status', 'like', "%{$search}%")
                    ->orWhere('payment_status', 'like', "%{$search}%")
                    ->orWhere('payment_method', 'like', "%{$search}%")
                    ->orWhereHas('address', function ($q) use ($search) {
                        $q->where('address_line_1', 'like', "%{$search}%")
                            ->orWhere('address_line_2', 'like', "%{$search}%")
                            ->orWhere('city', 'like', "%{$search}%")
                            ->orWhere('country_code', 'like', "%{$search}%")
                            ->orWhere('postal_code', 'like', "%{$search}%")
                            ->orWhere('stats', 'like', "%{$search}%");
                    });
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('payment_status')) {
            $query->where('payment_status', $request->payment_status);
        }

        $orders = $query->orderBy('created_at', 'desc')
            ->orderBy('id', 'desc')
            ->skip($offset)
            ->take($perPage + 1) // Take one extra to check for next page
            ->get();


        $hasNextPage = $orders->count() > $perPage;
        if ($hasNextPage) {
            $orders = $orders->slice(0, $perPage);
        }

        $formattedOrders = $orders->map(function ($order) {
            return $order->load(['orderItem', 'buyer.user']);
        });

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
                'search_param' => [
                    'search' => $request->input('search', ''),
                    'status' => $request->input('status', ''),
                    'payment_status' => $request->input('payment_status', ''),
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
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $order = Order::with(['orderItem.product', 'orderItem.seller', 'buyer', 'address'])
            ->findOrFail($id);

        foreach ($order->orderItem as $item) {
            $item->attributes = json_decode($item->attributes, true );
            if ($item->product && isset($item->product->image)) {
                $item->product->image = $this->fileService->multipleDisplayUploadFile($item->product->image);

            }
        }

        return response()->json([
            'verified' => true,
            'status' => 'success',
            'data' => $order,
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
        $orders = Order::findOrFail($id);
        $request->validate([
            'status' => 'required|in:pending,processing,shipped,delivered,canceled',
        ]);

        DB::beginTransaction();
        try {
            $orders->update(['status' => $request->status]);
            DB::commit();
            return response()->json([
                'verified' => true,
                'status' => 'success',
                'message' => 'Order have been' . ' ' . $request->status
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
