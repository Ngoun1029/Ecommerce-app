<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Transaction extends Model
{
    use HasFactory;

    protected $table = 'transactions';

    protected $fillable = [
        'buyer_id',
        'seller_id',
        'amount',
        'status',
        'reference_id',
        'type',
    ];

    protected $casts = [
        'buyer_id' => 'integer',
        'seller_id' => 'integer',
        'amount' => 'double',
        'reference_id' => 'integer',
    ];

    public function buyer(){
        return $this->belongsTo(Buyer::class);
    }

    public function seller(){
        return $this->belongsTo(Seller::class);
    }

    public function orderItem(){
        return $this->belongsTo(OrderItem::class, 'reference_id');
    }
}
