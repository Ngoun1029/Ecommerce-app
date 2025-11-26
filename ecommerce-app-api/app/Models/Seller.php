<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Seller extends Model
{
    use HasFactory;

    protected $fillable = [
       'user_id',
       'rating',
       'status',
       'balance',
    ];

    protected $casts = [
        'balance' => 'double',
        'status' => 'integer',
        'rating' => 'integer',
    ];

    protected $hidden = [];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function orderItem(){
        return $this->hasMany(Seller::class);
    }

    public function transaction(){
        return $this->hasMany(Transaction::class);
    }
}
