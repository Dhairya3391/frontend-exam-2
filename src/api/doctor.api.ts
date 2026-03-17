import { apiClient } from "./client";
import type { DoctorQueueItem } from "./types";
import { toUiQueueStatus } from "../utils/queue";

export const doctorApi = {
  getQueue: async (): Promise<DoctorQueueItem[]> => {
    const response = await apiClient.get<DoctorQueueItem[]>("/doctor/queue");
    return response.data
      .map((item) => ({
        ...item,
        status: toUiQueueStatus(item.status),
      }))
      .sort((left, right) => left.tokenNumber - right.tokenNumber);
  },
};
