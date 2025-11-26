<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Buyer;
use App\Models\Order;
use App\Models\Product;
use App\Models\RequestAsSeller;
use App\Models\Seller;
use App\Models\Transaction;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{

    public function dashboard()
    {

        $totalRequestAsSeller = RequestAsSeller::count();

        $totalUsers   = User::count();
        $newUsersThisWeek = User::where('created_at', '>=', Carbon::now()->subWeek())->count();

        $totalBuyers  = Buyer::count();
        $totalSellers = Seller::count();
        $pendingSellerRequests = RequestAsSeller::where('pending_status', 'pending')->count();

        $bannedUsers  = User::where('status', 1)->count();
        $unbannedUsers = User::where('status', 0)->count();
        $totalProduct = Product::count();

        $totalTransactions = Transaction::count();
        $totalRevenue = Transaction::where('status', 'completed')->sum('amount');
        $pendingTransactions = Transaction::where('status', 'pending')->count();
        $failedTransactions = Transaction::where('status', 'failed')->count();

        $totalOrder = Order::count();

        // Income over last 6 months (chart)
        $incomeGrowth = Transaction::select(
            DB::raw("DATE_TRUNC('month', created_at) as month"),
            DB::raw("SUM(amount) as total_amount")
        )
            ->where('status', 'completed')
            ->where('created_at', '>=', Carbon::now()->subMonths(6))
            ->groupBy('month')
            ->orderBy('month')
            ->pluck('total_amount', 'month');

        // Credit vs Debit Pie Chart
        $creditDebit = Transaction::select(
            'type',
            DB::raw("COUNT(*) as count")
        )
            ->groupBy('type')
            ->pluck('count', 'type');
        $userGrowth = User::select(
            DB::raw("DATE_TRUNC('week', created_at) as week"),
            DB::raw('COUNT(*) as count')
        )
            ->where('created_at', '>=', Carbon::now()->subWeeks(6))
            ->groupBy('week')
            ->orderBy('week')
            ->pluck('count', 'week');

        // Buyer Registrations (last 6 months)
        $buyerGrowth = Buyer::select(
            DB::raw("DATE_TRUNC('month', created_at) as month"),
            DB::raw('COUNT(*) as count')
        )
            ->where('created_at', '>=', Carbon::now()->subMonths(6))
            ->groupBy('month')
            ->orderBy('month')
            ->pluck('count', 'month');

        // Seller Request Status
        $sellerRequestStatus = RequestAsSeller::select('pending_status', DB::raw('COUNT(*) as count'))
            ->groupBy('pending_status')
            ->pluck('count', 'pending_status');

        // --- Recent Activities ---
        $recentUsers = User::latest()->take(5)->get(['id', 'full_name', 'email', 'created_at']);
        $recentRequests = RequestAsSeller::latest()->take(5)->get(['id', 'user_id', 'description', 'pending_status', 'created_at']);

        return response()->json([
            'verified' => true,
            'status'   => 'success',
            'data'     => [
                'users' => [
                    'total' => $totalUsers,
                    'new_this_week' => $newUsersThisWeek,
                    'banned' => $bannedUsers,
                    'unbanned' => $unbannedUsers,
                ],
                'buyers' => [
                    'total' => $totalBuyers,
                ],
                'sellers' => [
                    'total' => $totalSellers,
                    'pending_requests' => $pendingSellerRequests,
                ],
                'products'=> [
                    'total' => $totalProduct,
                ],
                'orders' => [
                    'total' => $totalOrder,
                ],
                'recent' => [
                    'users' => $recentUsers,
                    'requests' => $recentRequests,
                ],
                'transactions' => [
                    'total' => $totalTransactions,
                    'revenue' => $totalRevenue,
                    'pending' => $pendingTransactions,
                    'failed' => $failedTransactions,
                ],
                'charts' => [
                    'user_growth' => $userGrowth,
                    'buyer_growth' => $buyerGrowth,
                    'seller_request_status' => $sellerRequestStatus,
                    'income_growth' => $incomeGrowth,
                    'credit_debit' => $creditDebit,
                ],
            ],
        ], 200);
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
