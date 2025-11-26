import { ProfileResponse } from "@/types/admins/profiles";
import { getAuthHeaders } from "../_auth";
import { apiRequest } from "@/app/lib/request";

export async function me(): Promise<ProfileResponse>{
    const headers =  await getAuthHeaders();
    return await apiRequest<ProfileResponse>(`/auth/me`, {
        method: 'GET',
        headers,
        revalidate:30,
    });
}