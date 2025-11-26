import { apiRequest } from "@/app/lib/request";
import { getAuthHeaders } from "../_auth";
import { TransactionDetailResponse, TransactionResponse } from "@/types/admins/Transactions";

export async function getTransactions(page:number, per_page: number): Promise<TransactionResponse>{
    const headers = await getAuthHeaders();
    return await apiRequest<TransactionResponse>(`/admin/transaction/data?page=${page}&per_page=${per_page}`, {
        method: 'GET',
        headers,
        revalidate: 30,
    });
}

export async function getTransactionsDetail(id: number): Promise<TransactionDetailResponse>{
    const headers = await getAuthHeaders();
    return await apiRequest<TransactionDetailResponse>(`/admin/transaction/detail/${id}`, {
        method: 'GET',
        headers,
        revalidate: 30,
    });
}

export async function transaction(id: number): Promise<void>{
    const headers = await getAuthHeaders();
    return await apiRequest<void>(`/admin/transaction/${id}`,{
        method: 'POST',
        headers,
    })
}
