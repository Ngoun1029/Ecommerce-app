import { Role } from "./Roles";

export interface profile{
    id : number;
    full_name: string;
    gender: string;
    email: string;
    role_id : number;
    role: Role;
    image: string;
    phone: string;
}

export interface ProfileResponse{
    verified: boolean;
    status: string;
    data: {
        user: profile;
    }
}