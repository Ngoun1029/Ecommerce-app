<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Service\FileService;
use App\Models\Banner;
use App\Models\Category;
use App\Models\Product;
use Carbon\Carbon;
use Illuminate\Http\Request;

class HomeController extends Controller
{

    private $fileService;

    public function __construct()
    {
        $this->fileService = new FileService();
    }

    public function banner()
    {
        $banners = Banner::with(['product'])->take(5)->get();

        $formattedBanners = $banners->map(function ($banner) {
            return [
                'id' => $banner->id,
                'product_name' => $banner->product->name,
                'product_description' => $banner->product->description,
                'product_image' => $this->fileService->multipleImageDisplaySingleImage($banner->product->image),
                'status' => $banner->status,
            ];
        });

        return response()->json([
            'verified' => true,
            'status' => 'success',
            'data' => $formattedBanners,
        ]);
    }

    public function topSaleToday()
    {
        $topSaleTodays = Product::with(['seller.user', 'category'])
            ->orderBy('top_today_sold', 'desc')
            ->take(10)
            ->get();

        // Transform the data into the required format
        $formattedTopSaleTodays = $topSaleTodays->map(function ($topSaleToday) {
            $topSaleToday->image = $this->fileService->multipleImageDisplaySingleImage($topSaleToday->image) ?? [];
            $topSaleToday->seller->user->image = $this->fileService->appendBaseUrl($topSaleToday->seller->user->image);
            return $topSaleToday;
        });

        // Return the paginated response with metadata
        return response()->json([
            'verified' => true,
            'status' => 'success',
            'data' => $formattedTopSaleTodays,
        ], 200);
    }

    public function category()
    {
        $categories = Category::all();

        return response()->json([
            'verified' => true,
            'status' => 'success',
            'data' => $categories,
        ], 200);
    }

    public function bestSellingProduct()
    {
        $bestSellingProducts = Product::with(['seller.user', 'category']) // eager load relations
            ->orderBy('top_monthly_sold', 'desc')
            ->take(4)
            ->get();

        $formattedBestSellingProducts = $bestSellingProducts->map(function ($bestSellingProduct) {
            $bestSellingProduct->seller->user->image = $this->fileService->appendBaseUrl($bestSellingProduct->seller->user->image);
            $bestSellingProduct->image = $this->fileService->multipleImageDisplaySingleImage($bestSellingProduct->image) ?? [];
            return $bestSellingProduct;
        });
        return response()->json([
            'verified' => true,
            'status' => 'success',
            'data' => $formattedBestSellingProducts,
        ], 200);
    }

    public function exploreOurProduct()
    {
        $exploreSellingProducts = Product::with(['seller.user', 'category']) // eager load relations
            ->orderBy('id', 'desc')
            ->take(10)
            ->get();


        // Transform the data into the required format
        $formattedExploreSellingProducts = $exploreSellingProducts->map(function ($exploreSellingProduct) {
            $exploreSellingProduct->seller->user->image = $this->fileService->appendBaseUrl($exploreSellingProduct->seller->user->image);
            $exploreSellingProduct->image = $this->fileService->multipleImageDisplaySingleImage($exploreSellingProduct->image) ?? [];
            return $exploreSellingProduct;
        });

        return response()->json([
            'verified' => true,
            'status' => 'success',
            'data' => $formattedExploreSellingProducts,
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
