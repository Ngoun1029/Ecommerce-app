<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TopUp extends Model
{
    use HasFactory;

    protected $table = 'top_ups';
    protected $fillable = [
        'user_id',
        'amount',
        'previous_balance',
        'new_balance',
        'payment_method',
        'transaction_id',
        'status',
        'note'
    ];

    protected $casts = [
        'amount' =>  'double',
        'previous_balance' => 'double',
        'new_balance' => 'double',
    ];

    public function user(){
        return $this->belongsTo(User::class);
    }

}
