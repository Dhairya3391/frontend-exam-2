import { apiClient } from "./client";
import type { QueueEntry, QueueStatus } from "./types";
import { toApiQueueStatus, toUiQueueStatus } from "../utils/queue";

const normalizeQueueEntry = (entry: QueueEntry): QueueEntry => ({
  ...entry,
  status: toUiQueueStatus(entry.status) as QueueStatus,
});

export const queueApi = {
  getByDate: async (date: string): Promise<QueueEntry[]> => {
    const response = await apiClient.get<QueueEntry[]>("/queue", {
      params: { date },
    });

    return response.data
      .map(normalizeQueueEntry)
      .sort((left, right) => left.tokenNumber - right.tokenNumber);
  },
  updateStatus: async (
    id: number,
    status: QueueStatus,
  ): Promise<QueueEntry> => {
    const response = await apiClient.patch<QueueEntry>(`/queue/${id}`, {
      status: toApiQueueStatus(status),
    });

    return normalizeQueueEntry(response.data);
  },
};
