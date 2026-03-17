import { apiClient } from "./client";
import type { Appointment, BookAppointmentRequest, QueueStatus } from "./types";
import { toUiQueueStatus } from "../utils/queue";

const normalizeAppointment = (appointment: Appointment): Appointment => {
  const queueEntry = appointment.queueEntry;

  if (queueEntry) {
    return {
      ...appointment,
      queueEntry: {
        ...queueEntry,
        status: toUiQueueStatus(queueEntry.status) as QueueStatus,
      },
    };
  }

  return appointment;
};

export const appointmentsApi = {
  create: async (payload: BookAppointmentRequest): Promise<Appointment> => {
    const response = await apiClient.post<Appointment>(
      "/appointments",
      payload,
    );
    return normalizeAppointment(response.data);
  },
  getMine: async (): Promise<Appointment[]> => {
    const response = await apiClient.get<Appointment[]>("/appointments/my");
    return response.data.map(normalizeAppointment);
  },
  getById: async (id: number): Promise<Appointment> => {
    const response = await apiClient.get<Appointment>(`/appointments/${id}`);
    return normalizeAppointment(response.data);
  },
};
