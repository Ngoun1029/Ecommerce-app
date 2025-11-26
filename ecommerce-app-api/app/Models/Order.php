<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    use HasFactory;

    protected $table = 'order';

    protected $fillable = [
        'buyer_id',
        'status',
        'total_amount',
        'shipping_address_id',
        'payment_status',
        'payment_method',
    ];

    protected $cast =[
        'total_amount' => 'decimal',
    ];

    public function buyer(){
        return $this->belongsTo(Buyer::class);
    }

    public function orderItem(){
        return $this->hasMany(OrderItem::class);
    }

    public function address(){
        return $this->belongsTo(Address::class,'shipping_address_id');
    }
}
