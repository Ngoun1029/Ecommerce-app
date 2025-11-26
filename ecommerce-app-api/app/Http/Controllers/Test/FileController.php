<?php

namespace App\Http\Controllers\Test;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Service\FileService;
use App\Models\Uploads;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class FileController extends Controller
{
    private $fileService;

    public function  __construct()
    {
        $this->fileService = new FileService();
    }
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $files = Uploads::all()->map(function ($file) {
            // Generate a temporary signed URL for private files
            $file->file_url = Storage::disk('s3')->temporaryUrl(
                $file->file_path,
                now()->addMinutes(10)
            );
            return $file;
            // $file->file_url = Storage::disk('s3')->url($file->file_path);
            // return $file;
        });

        return response()->json([
            'verified' => true,
            'status' => 'success',
            'data' => $files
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
            'file' => 'file|mimes:jpg,jpeg,png,gif,mp4|max:20000',
        ]);
        try {
            $file = $request->file('file');
            $path = Storage::disk('s3')->put('uploads', $file, 'product');
            $uploads = Uploads::create([
                'file_name' => $file->getClientOriginalName(),
                'file_path' => $path,
            ]);
            return response()->json([
                'verified' => true,
                'status' => 'success',
                'message' => 'upload successfully',
                'data' => $uploads
            ], 200);
        } catch (Exception $e) {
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
        $file = Uploads::findOrFail($id);
        // Delete from S3 (using the relative path saved in DB)
        if (Storage::disk('s3')->exists($file->file_path)) {
            Storage::disk('s3')->delete($file->file_path);
        }

        // Delete from database
        $file->delete();

        return response()->json([
            'verified' => true,
            'status' => 'success',
            'message' => 'File deleted successfully',
            'deleted_file' => $file->file_path,
        ]);
    }
}
