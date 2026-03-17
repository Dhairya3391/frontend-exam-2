import { apiClient } from "./client";
import type { AddReportRequest } from "./types";

export type Report = {
  id: number;
  diagnosis: string;
  testRecommended?: string;
  remarks?: string;
  doctor?: {
    name?: string;
  };
  appointment?: {
    id: number;
    appointmentDate?: string;
  };
};

export const reportsApi = {
  getMine: async (): Promise<Report[]> => {
    const response = await apiClient.get<Report[]>("/reports/my");
    return response.data;
  },
  create: async (
    appointmentId: number,
    payload: AddReportRequest,
  ): Promise<Report> => {
    const response = await apiClient.post<Report>(
      `/reports/${appointmentId}`,
      payload,
    );
    return response.data;
  },
};
