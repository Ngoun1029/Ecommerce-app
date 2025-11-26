<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Buyer extends Model
{
    use HasFactory;

    protected $fillable = [
       'user_id',
       'loyalty_points',
       'balance',
    ];

    protected $casts = [
        'loyalty_points' => 'integer',
        'balance' => 'double',
    ];

    protected $hidden = [];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function order(){
        return $this->hasMany(Order::class);
    }

    public function transaction(){
        return $this->hasMany(Transaction::class);
    }
}
