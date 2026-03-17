export type Role = "admin" | "patient" | "receptionist" | "doctor";

export type User = {
  id: number;
  name: string;
  email: string;
  role: Role;
  clinicId: number;
  clinicName: string;
  clinicCode: string;
};

export type LoginRequest = {
  email: string;
  password: string;
};

export type LoginResponse = {
  token: string;
  user: User;
};

export type Appointment = {
  id: number;
  appointmentDate: string;
  timeSlot: string;
  status: "scheduled" | "queued" | "in_progress" | "done" | "cancelled";
  patientId: number;
  clinicId: number;
  createdAt: string;
  queueEntry?: QueueEntry;
  prescription?: AppointmentPrescription | null;
  report?: AppointmentReport | null;
};

export type QueueStatus = "waiting" | "in_progress" | "done" | "skipped";

export type QueueEntry = {
  id: number;
  tokenNumber: number;
  status: QueueStatus;
  queueDate: string;
  appointmentId: number;
  appointment?: {
    patient?: {
      name?: string;
      phone?: string;
    };
  };
};

export type DoctorQueueItem = {
  id: number;
  tokenNumber: number;
  status: string;
  patientName: string;
  patientId: number;
  appointmentId: number;
};

export type BookAppointmentRequest = {
  appointmentDate: string;
  timeSlot: string;
};

export type QueueUpdateRequest = {
  status: QueueStatus;
};

export type PrescriptionMedicine = {
  name: string;
  dosage: string;
  duration: string;
};

export type AddPrescriptionRequest = {
  medicines: PrescriptionMedicine[];
  notes?: string;
};

export type AddReportRequest = {
  diagnosis: string;
  testRecommended?: string;
  remarks?: string;
};

export type AppointmentPrescription = {
  id?: number;
  medicines?: PrescriptionMedicine[];
  notes?: string;
  doctor?: {
    name?: string;
  };
};

export type AppointmentReport = {
  id?: number;
  diagnosis?: string;
  testRecommended?: string;
  remarks?: string;
  doctor?: {
    name?: string;
  };
};

export type AdminClinic = {
  name: string;
  code: string;
  userCount: number;
  appointmentCount: number;
  queueCount: number;
};

export type AdminUser = {
  id: number;
  name: string;
  email: string;
  role: Role;
  phone?: string;
  createdAt: string;
};

export type CreateAdminUserRequest = {
  name: string;
  email: string;
  password: string;
  role: Extract<Role, "receptionist" | "patient" | "doctor">;
  phone?: string;
};

export type ApiErrorBody = {
  error?: string;
  message?: string;
};
