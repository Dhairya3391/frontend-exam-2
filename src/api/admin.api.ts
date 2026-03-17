import { apiClient } from "./client";
import type { AdminClinic, AdminUser, CreateAdminUserRequest } from "./types";

export const adminApi = {
  getClinic: async (): Promise<AdminClinic> => {
    const response = await apiClient.get<AdminClinic>("/admin/clinic");
    return response.data;
  },
  getUsers: async (): Promise<AdminUser[]> => {
    const response = await apiClient.get<AdminUser[]>("/admin/users");
    return response.data;
  },
  createUser: async (payload: CreateAdminUserRequest): Promise<AdminUser> => {
    const response = await apiClient.post<AdminUser>("/admin/users", payload);
    return response.data;
  },
};
