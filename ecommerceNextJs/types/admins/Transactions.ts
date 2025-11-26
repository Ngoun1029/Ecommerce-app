import { Buyer } from "./Buyers";
import { Metadata } from "./MetaData";
import { Seller } from "./Seller";

export interface Transaction {
    id: number;
    buyer_id:number;
    seller_id: number;
    amount: number;
    status: string;
    reference_id: number;
    type: string;
    created_at: string;
    updated_at: string;
    buyer: Buyer;
    seller: Seller;
}

export interface TransactionDetailResponse{
    verified: boolean;
    status: string;
    data: Transaction;
}

export interface TransactionResponse{
    status: string;
    data: Transaction[];
    metadata: Metadata;
}