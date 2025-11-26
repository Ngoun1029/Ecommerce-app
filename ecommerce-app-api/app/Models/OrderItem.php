<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class OrderItem extends Model
{
    use HasFactory;

    protected $fillable =[
        'order_id',
        'product_id',
        'seller_id',
        'quantity',
        'price',
        'attributes',
        'sub_total',
    ];

    protected $cast = [
        'quantity' => 'integer',
        'price' => 'double',
        'attributes' => 'array',
    ];

    public function order(){
        return $this->belongsTo(Order::class);
    }

    public function product(){
        return $this->belongsTo(Product::class);
    }

    public function seller(){
        return $this->belongsTo(Seller::class);
    }

    public function transaction(){
        return $this->hasOne(Transaction::class, 'reference_id');
    }
}
