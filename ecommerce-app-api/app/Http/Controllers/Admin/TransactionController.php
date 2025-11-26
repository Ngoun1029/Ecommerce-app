<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Service\FileService;
use App\Models\Order;
use App\Models\Seller;
use App\Models\Transaction;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TransactionController extends Controller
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
        $page = max(1, (int) $request->query('page', 1));
        $offset = ($page - 1) * $perPage;

        $query = Transaction::with(['seller.user', 'buyer.user']);

        $transactions = $query->orderBy('created_at', 'desc')
            ->skip($offset)
            ->take($perPage + 1)
            ->get();

        $hasNextPage = $transactions->count() > $perPage;
        if ($hasNextPage) {
            $transactions = $transactions->slice(0, $perPage);
        }

        $formattedTransaction = $transactions->map(function ($transaction) {
            return $transaction;
        });

        return response()->json([
            'verified' => true,
            'status' => 'success',
            'data' => $formattedTransaction,
            'metadata' => [
                'per_page' => (int) $perPage,
                'current_page' => $page,
                'has_next_page' => $hasNextPage,
                'from' => $offset + 1,
                'to' => $offset + $transactions->count(),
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
    public function store(Request $request, string $id)
    {
        DB::beginTransaction();
        try {
            $orders = Order::findOrFail($id);
            if($orders->payment_status == 'paid'){
                return response()->json([
                    'verified' => false,
                    'status'   => 'error',
                    'message' => 'Order already paid',
                ], 400);
            }
            $buyerId = $orders->buyer_id;
            foreach ($orders->orderItem as $item) {
                Transaction::create([
                    'buyer_id' => $buyerId,
                    'seller_id' => $item->seller_id,
                    'amount' => $item->sub_total,
                    'status' => 'completed',
                    'reference_id' => $item->id,
                    'type' => 'credit',
                ]);
                Seller::where('id', $item->seller_id)
                    ->increment('balance', $item->sub_total);
            }
            $orders->update(['payment_status' => 'paid']);

            DB::commit();
            return response()->json([
                'verified' => true,
                'status' => 'success',
                'message' => 'transfer success',
            ], 200);
        } catch (Exception $e) {
            DB::rollBack();
            return response()->json([
                'verified' => false,
                'status'   => 'error',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $transactions = Transaction::with(['buyer.user', 'seller.user'])->findOrFail($id);
        $transactions->buyer->user->image = $this->fileService->appendBaseUrl($transactions->buyer->user->image);
        $transactions->seller->user->image = $this->fileService->appendBaseUrl($transactions->seller->user->image);
        return response()->json([
            'verified' => true,
            'status' => 'error',
            'data' => $transactions,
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
