import { Metadata } from "./MetaData";
import { User } from "./Users";

export interface TopUps{
    id:number;
    user_id: number;
    amount: number;
    previous_balance: number;
    new_balance: number;
    payment_method: string;
    transaction_id: string;
    status: string;
    note: string;
    created_at: string;
    updated_at: string;
    user: User;
}

export interface TopUpsResponse {
    status: string;
    data: TopUps[];
    metadata: Metadata;
}

export interface TopUpsDetailResponse{
    verified: boolean;
    status: string;
    data: TopUps;
}
