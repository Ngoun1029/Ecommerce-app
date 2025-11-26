<?php

namespace App\Http\Controllers;

use App\Models\Buyer;
use App\Models\TopUp;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TopUpController extends Controller
{

    private $auth;
    public function __construct()
    {
        $this->auth = auth('api')->user();
    }
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $perPage = $request->query('per_page', 15);
        $page = max(1, (int)$request->query('page', 1));
        $offset = ($page - 1) * $perPage;

        $topUps = TopUp::where('user_id', $this->auth->id)
            ->orderBy('created_at', 'desc')
            ->orderBy('id', 'desc')
            ->skip($offset)
            ->take($perPage + 1)
            ->get();

        $hasNextPage = $topUps->count() > $perPage;
        if ($hasNextPage) $topUps = $topUps->slice(0, $perPage);

        $formattedTopUps = $topUps->map(function ($review) {
            return $review;
        });

        return response()->json([
            'verified' => true,
            'status' => 'success',
            'data' => $formattedTopUps,
            'metadata' => [
                'per_page' => (int) $perPage,
                'current_page' => $page,
                'has_next_page' => $hasNextPage,
                'from' => $offset + 1,
                'to' => $offset + $topUps->count(),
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
        $request->validate([
            'amount' => 'required|numeric',
        ]);

        DB::beginTransaction();
        try {
            $user = $this->auth;

            $previous = $user->buyer->balance;
            $newBalance = $previous + $request->amount;

            // Update user balance
            $user->buyer->update(['balance' => $newBalance]);

            // Create top-up record
            TopUp::create([
                'user_id' => $user->id,
                'amount' => $request->amount,
                'previous_balance' => $previous,
                'new_balance' => $newBalance,
                'payment_method' => 'system',
                'transaction_id' => 'SYS-' . strtoupper(uniqid()),
                'status' => 'success',
                'note' => 'User wallet top-up',
            ]);
            DB::commit();

            return response()->json([
                'verified' => true,
                'status' => 'success',
                'message' => 'Top Up Successfully',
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

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $topUp = TopUp::findOrFail($id);
        return response()->json([
            'verified' => true,
            'status' => 'success',
            'data' => $topUp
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
