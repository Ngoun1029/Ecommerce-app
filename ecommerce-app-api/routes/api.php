<?php

use App\Http\Controllers\AddressController;
use App\Http\Controllers\Admin\AdminController;
use App\Http\Controllers\Admin\BannerController;
use App\Http\Controllers\Admin\BuyerController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\RequestAsSellerController;
use App\Http\Controllers\Admin\RoleController;
use App\Http\Controllers\Admin\SellerController;
use App\Http\Controllers\Admin\TransactionController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\CartController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\Seller\CategoryController;
use App\Http\Controllers\Seller\ProductController;
use App\Http\Controllers\SellerProfileController;
use App\Http\Controllers\Test\FileController;
use App\Http\Controllers\Test\TestingController;
use App\Http\Controllers\TopUpController;
use App\Http\Controllers\WishlistController;
use App\Models\Transaction;
use Illuminate\Support\Facades\App;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/


Route::group(['prefix' => 'auth'], function () {
    Route::post('login', [AuthController::class, 'login']);
    Route::post('register', [AuthController::class, 'register']);

    // Protected JWT routes
    Route::group(['middleware' => 'auth:api'], function () {
        Route::post('logout', [AuthController::class, 'logout']);
        Route::post('refresh', [AuthController::class, 'refresh']);
        Route::get('me', [AuthController::class, 'me']);
        Route::post('password-change', [AuthController::class, 'passwordChange']);
        Route::post('image-update', [AuthController::class, 'imageUpdate']);
        Route::patch('profile-update', [AuthController::class, 'update']);
        Route::apiResource('addresses', AddressController::class);
    });
});

// Admin routes
Route::middleware(['auth:api', 'role:admin'])->group(function () {
    Route::prefix('admin')->group(function () {
        Route::get('admin-dashboard', [DashboardController::class, 'dashboard']);
        Route::apiResource('roles', RoleController::class);
        Route::get('users/data', [UserController::class, 'index']);
        Route::get('users/search', [UserController::class, 'search']);
        Route::get('users/detail/{id}', [UserController::class, 'show']);
        Route::put('users/{id}/ban', [UserController::class, 'banUser']);
        Route::put('users/{id}/unban', [UserController::class, 'unbanUser']);
        Route::get('sellers/data', [SellerController::class, 'index']);
        Route::get('sellers/search', [SellerController::class, 'search']);
        Route::get('sellers/detail/{id}', [SellerController::class, 'show']);
        Route::get('request-as-sellers/data', [RequestAsSellerController::class, 'index']);
        Route::get('request-as-sellers/search', [RequestAsSellerController::class, 'search']);
        Route::get('request-as-sellers/detail/{id}', [RequestAsSellerController::class, 'show']);
        Route::delete('request-as-sellers/remove/{id}', [RequestAsSellerController::class, 'destroy']);
        Route::post('sellers/approval/{id}', [RequestAsSellerController::class, 'approval']);
        Route::post('sellers/rejected/{id}', [RequestAsSellerController::class, 'rejected']);
        Route::apiResource('banners', BannerController::class);
        Route::get('products/data', [\App\Http\Controllers\Admin\ProductController::class, 'index']);
        Route::get('products/search', [\App\Http\Controllers\Admin\ProductController::class, 'search']);
        Route::get('products/detail/{id}', [\App\Http\Controllers\Admin\ProductController::class, 'show']);
        Route::patch('products/badge/update/{id}', [\App\Http\Controllers\Admin\ProductController::class, 'update']);
        Route::get('buyers/data', [BuyerController::class, 'index']);
        Route::get('buyers/search', [BuyerController::class, 'search']);
        Route::get('buyers/detail/{id}', [BuyerController::class, 'show']);
        Route::get('orders/data', [\App\Http\Controllers\Admin\OrderController::class, 'index']);
        Route::get('orders/search', [\App\Http\Controllers\Admin\OrderController::class, 'search']);
        Route::get('orders/{id}', [\App\Http\Controllers\Admin\OrderController::class, 'show']);
        Route::patch('orders/update/{id}', [\App\Http\Controllers\Admin\OrderController::class, 'update']);
        Route::get('transaction/data',[TransactionController::class, 'index']);
        Route::post('transaction/{id}', [TransactionController::class, 'store']);
        Route::get('transaction/detail/{id}', [TransactionController::class, 'show']);
        Route::get('top-up/data', [\App\Http\Controllers\Admin\TopUpController::class,'index']);
        Route::get('top-up/detail/{id}', [\App\Http\Controllers\Admin\TopUpController::class,'show']);
    });
});

// Seller routes
Route::middleware(['auth:api', 'role:seller'])->group(function () {
    Route::prefix('seller')->group(function () {
        Route::get('dashboard', [\App\Http\Controllers\Seller\DashboardController::class, 'dashboard']);
        Route::apiResource('categories',  CategoryController::class);
        Route::apiResource('products', ProductController::class);
        Route::get('products-edit/{id}', [ProductController::class, 'edit']);
        Route::put('products-update/{id}', [ProductController::class, 'update']);
        Route::post('products-attribute-update/{id}', [ProductController::class, 'updateAttribute']);
        Route::post('products-update-image/{id}', [ProductController::class, 'updateImage']);
        Route::get('product/search', [ProductController::class, 'search']);
        Route::get('order-items/data', [\App\Http\Controllers\Seller\OrderController::class, 'index']);
        Route::get('order-items/search  ', [\App\Http\Controllers\Seller\OrderController::class, 'search']);
        Route::get('order-items-graph', [\App\Http\Controllers\Seller\OrderController::class, 'orderGraph']);
        Route::get('order-items/detail/{id}', [\App\Http\Controllers\Seller\OrderController::class, 'show']);
    });
});


Route::middleware(['auth:api', 'role:buyer'])->group(function () {
    Route::prefix('buyer')->group(function () {
        Route::apiResource('carts', CartController::class);
        Route::get('orders/data', [OrderController::class, 'index']);
        Route::get('orders/detail/{id}', [OrderController::class, 'show']);
        Route::post('orders', [OrderController::class, 'store']);
        Route::get('orders/detail/{id}', [OrderController::class, 'show']);
        Route::put('orders/cancel/{id}', [OrderController::class, 'cancel']);
        Route::post('request-as-seller', [RequestAsSellerController::class, 'requestAsSeller']);
        Route::get('reviews/data/{productId}', [ReviewController::class, 'index']);
        Route::post('reviews', [ReviewController::class, 'store']);
        Route::get('reviews/detail/{id}', [ReviewController::class, 'show']);
        Route::put('reviews/update/{id}', [ReviewController::class, 'update']);
        Route::delete('reviews/delete/{id}', [ReviewController::class, 'destroy']);
        Route::apiResource('wishlists', WishlistController::class);
        Route::get('top-up/data', [TopUpController::class,'index']);
        Route::get('top-up/detail/{id}', [TopUpController::class, 'show']);
        Route::post('top-up', [TopUpController::class, 'store']);
    });
});


Route::prefix('home')->group(function () {
    Route::get('category', [HomeController::class, 'category']);
    Route::get('banners', [HomeController::class, 'banner']);
    Route::get('top-sale-today', [HomeController::class, 'topSaleToday']);
    Route::get('best-selling-product', [HomeController::class, 'bestSellingProduct']);
    Route::get('explore-our-product', [HomeController::class, 'exploreOurProduct']);
});

Route::prefix('product')->group(function () {
    Route::get('list', [\App\Http\Controllers\ProductController::class, 'index']);
    Route::get('detail/{id}', [\App\Http\Controllers\ProductController::class, 'show']);
    Route::get('search', [\App\Http\Controllers\ProductController::class, 'search']);
    Route::get('top-sale-today-list', [\App\Http\Controllers\ProductController::class, 'topSaleTodayList']);
    Route::get('best-sell-product-list', [\App\Http\Controllers\ProductController::class, 'bestSellProductList']);
    Route::get('explore-our-product-list', [\App\Http\Controllers\ProductController::class, 'exploreOurProductList']);
});

Route::post('upload-image-s3', [TestingController::class, 'storeFile']);
Route::post('upload-s3', [FileController::class, 'store']);
Route::get('upload-s3-view', [FileController::class, 'index']);


Route::prefix('seller-profile')->group(function () {
    Route::get('/{id}', [SellerProfileController::class, 'sellerProfile']);
    Route::get('product-list/{id}', [SellerProfileController::class, 'sellerProfileProductList']);
});

Route::group(['middleware' => 'auth:api'], function () {});
