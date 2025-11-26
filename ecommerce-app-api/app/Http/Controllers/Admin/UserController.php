<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Service\FileService;
use App\Models\Buyer;
use App\Models\Role;
use App\Models\Seller;
use App\Models\User;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class UserController extends Controller
{

    private $filerService;
    public function __construct(){
        $this->filerService = new FileService();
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

        $query = User::with('role');

        // Fetch users with pagination
        $users = $query->orderBy('created_at', 'desc')
            ->orderBy('id', 'desc')
            ->skip($offset)
            ->take($perPage + 1) // Take one extra to check for next page
            ->get();

        // Check if there's a next page
        $hasNextPage = $users->count() > $perPage;
        if ($hasNextPage) {
            $users = $users->slice(0, $perPage);
        }

        // Format the users
        $formattedUsers = $users->map(function ($user) {
            $user->image = $this->filerService->appendBaseUrl($user->image);
            return $user;
        });

        // Return response with metadata
        return response()->json([
            'status' => 'success',
            'data' => $formattedUsers,
            'metadata' => [
                'per_page' => (int) $perPage,
                'current_page' => $page,
                'has_next_page' => $hasNextPage,
                'from' => $offset + 1,
                'to' => $offset + $users->count(),
            ]
        ], 200);
    }

    public function search(Request $request)
    {
        $perPage = (int) $request->query('per_page', 15);
        $page = max(1, (int) $request->query('page', 1));
        $offset = ($page - 1) * $perPage;

        $query = User::query();

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where('full_name', 'LIKE', "%{$search}%")
                ->orWhere('email', 'LIKE', "%{$search}%")
                ->orWhere('phone', 'LIKE', "%{$search}%")
                ->whereHas('role', function ($role) use ($search){
                    $role->where('name', 'LIKE', "%{$search}%");
                });
        }

        $users = $query->orderBy('created_at', 'desc')
            ->orderBy('id', 'desc')
            ->skip($offset)
            ->take($perPage + 1)
            ->get();

        $hasNextPage = $users->count() > $perPage;
        if ($hasNextPage) {
            $users = $users->slice(0, $perPage);
        }

        $formattedUsers = $users->map(function ($user) {
            return $user;
        });

        return response()->json([
            'status' => 'success',
            'data' => $formattedUsers,
            'metadata' => [
                'per_page' => (int) $perPage,
                'current_page' => $page,
                'has_next_page' => $hasNextPage,
                'from' => $offset + 1,
                'to' => $offset + $users->count(),
                'search_params' => [
                    'search' => $request->input('search', ''),
                ],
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
     */
    public function store(Request $request)
    {
        //
    }

    /**
     * Display the specified resource.
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function show(string $id)
    {
        $users = User::with('role')->findOrFail($id);

        return response()->json([
            'verified' => true,
            'status' => 'success',
            'data' => $users
        ], 200);
    }


    /**
     * Ban the specified user.
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function banUser(string $id)
    {
        $users = User::findOrFail($id);
        try {
            $users->update(['status' => 'banned']);
            return response()->json([
                'verified' => true,
                'status' => 'success',
                'message' => 'User banned successfully',
            ], 200);
        } catch (Exception $e) {
            return response()->json([
                'verified' => false,
                'status' => 'error',
                'message' => Str::limit($e->getMessage(), 150, '...'),
            ], 500);
        }
    }

    /**
     * Display the specified resource.
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function unbanUser(string $id)
    {
        $users = User::findOrFail($id);
        try {
            $users->update(['status' => 'active']);
            return response()->json([
                'verified' => true,
                'status' => 'success',
                'message' => 'User unbanned successfully',
            ], 200);
        } catch (Exception $e) {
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
