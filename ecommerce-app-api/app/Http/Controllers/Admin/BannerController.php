<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Service\FileService;
use App\Models\Banner;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class BannerController extends Controller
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
        if (!in_array($perPage, [5, 15, 30])) {
            $perPage = 15;
        }
        $page = max(1, (int) $request->query('page', 1));
        $offset = ($page - 1) * $perPage;

        $query = Banner::with(['product']);

        $banners = $query->orderBy('created_at', 'desc')
            ->orderBy('id', 'desc')
            ->skip($offset)
            ->take($perPage + 1)
            ->get();

        // Check if there's a next page
        $hasNextPage = $banners->count() > $perPage;
        if ($hasNextPage) {
            $banners = $banners->slice(0, $perPage);
        }
        $formattedBanner = $banners->map(function ($banner) {
            return [
                'id' => $banner->id,
                'product_id' => $banner->product_id,
                'product_name' => $banner->product->name,
                'product_image' => $this->fileService->multipleImageDisplaySingleImage($banner->product->image),
                'status' => $banner->status,
                'created_at' => $banner->created_at->format('Y-m-d H:i:s'),
                'updated_at' => $banner->updated_at->format('Y-m-d H:i:s'),
            ];
        });

        return response()->json([
            'verified' => true,
            'status' => 'success',
            'data' => $formattedBanner,
            'metadata' => [
                'per_page' => (int) $perPage,
                'current_page' => $page,
                'has_next_page' => $hasNextPage,
                'from' => $offset + 1,
                'to' => $offset + $banners->count(),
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
        $request->validate([
            'banners' => 'required|array',
            'banners.*.product_id' => 'integer|exists:products,id',
            'banners.*.status' => 'string|in:active,inactive,pending',
        ]);

        DB::beginTransaction();
        try {
            $savedBanners = [];

            foreach ($request->banners as $bannerData) {
                $savedBanners[] = Banner::create([
                    'product_id' => $bannerData['product_id'],
                    'status'     => $bannerData['status'],
                ]);
            }

            DB::commit();

            return response()->json([
                'verified' => true,
                'status'   => 'success',
                'message'  => 'Banners created successfully',
                'data'     => $savedBanners,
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
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $banner = Banner::findOrFail($id)->with(['product'])->first();
        return response()->json([
            'verified' => true,
            'status' => 'success',
            'data' => $banner,
        ],200);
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
        $banner = Banner::findOrFail($id);

        $request->validate([
            'product_id' => 'integer|exists:products,id',
            'status' => 'string|in:active,inactive,pending',
        ]);

        DB::beginTransaction();
        try{
            $banner->update([
                'product_id' => $request->product_id,
                'status' => $request->status,
            ]);

            DB::commit();
            return response()->json([
                'verified' => true,
                'status' => 'success',
                'message' => 'Banner updated successfully',
                'data' => $banner,
            ],200);
        }
        catch(Exception $e){
            DB::rollBack();
            return response()->json([
                'verified' => false,
                'status' => 'error',
                'message' => Str::limit($e->getMessage(), 150, '...'),
            ],500);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $banners = Banner::findOrFail($id);

        $banners->delete();

        return response()->json([
            'verified' => true,
            'status' => 'success',
            'message' => 'Banner delete successfully',
        ],200);
    }
}
