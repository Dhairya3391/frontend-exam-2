import { apiClient } from "./client";
import type { AddPrescriptionRequest } from "./types";

export type Prescription = {
  id: number;
  notes?: string;
  medicines: Array<{
    name: string;
    dosage: string;
    duration: string;
  }>;
  doctor?: {
    name?: string;
  };
  appointment?: {
    id: number;
    appointmentDate?: string;
  };
};

export const prescriptionsApi = {
  getMine: async (): Promise<Prescription[]> => {
    const response = await apiClient.get<Prescription[]>("/prescriptions/my");
    return response.data;
  },
  create: async (
    appointmentId: number,
    payload: AddPrescriptionRequest,
  ): Promise<Prescription> => {
    const response = await apiClient.post<Prescription>(
      `/prescriptions/${appointmentId}`,
      payload,
    );
    return response.data;
  },
};
