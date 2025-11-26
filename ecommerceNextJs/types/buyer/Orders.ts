
export interface Orders {
    id: number;
    buyer_id: number;
    status: string;
    total_amount: string;
    shipping_address_id: number;
    payment_status: string;
    payment_method: string;
    created_at: string;
    updated_at: string;
    // Some endpoints use order_items; keep both optional for compatibility
    order_items?: OrderItem[];
    order_item?: OrderItem[];
}

export interface OrderItem {
    id: number;
    order_id: number;
    product_id: number;
    seller_id: number;
    quantity: number;
    price: string;
    sub_total: string;
    attributes: {
        color: string[];
        size: string[];
    };
    created_at: string;
    updated_at: string;
}