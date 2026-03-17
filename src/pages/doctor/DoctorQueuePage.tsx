import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { doctorApi } from "../../api/doctor.api";
import { prescriptionsApi } from "../../api/prescriptions.api";
import { reportsApi } from "../../api/reports.api";
import {
  getApiErrorPresentation,
  isDuplicateLikeError,
} from "../../api/errors";
import { EmptyState } from "../../components/common/EmptyState";
import { ErrorState } from "../../components/common/ErrorState";
import { LoadingState } from "../../components/common/LoadingState";
import { PageHeader } from "../../components/common/PageHeader";
import { StatusBadge } from "../../components/common/StatusBadge";
import { useAuth } from "../../hooks/useAuth";

const prescriptionSchema = z.object({
  medicineName: z.string().min(1, "Medicine name is required"),
  dosage: z.string().min(1, "Dosage is required"),
  duration: z.string().min(1, "Duration is required"),
  notes: z.string().optional(),
});

const reportSchema = z.object({
  diagnosis: z.string().min(1, "Diagnosis is required"),
  testRecommended: z.string().optional(),
  remarks: z.string().optional(),
});

type PrescriptionFormValues = z.infer<typeof prescriptionSchema>;
type ReportFormValues = z.infer<typeof reportSchema>;

type SubmissionState = {
  prescriptionSubmitted: boolean;
  reportSubmitted: boolean;
};

const defaultSubmissionState: SubmissionState = {
  prescriptionSubmitted: false,
  reportSubmitted: false,
};

const isSelectableStatus = (status: string): boolean =>
  status === "in_progress" || status === "done";

const doctorSubmissionKey = (userId: number | undefined): string =>
  `cms_doctor_submissions_${userId ?? "unknown"}`;

const readPersistedSubmissions = (
  storageKey: string,
): Record<number, SubmissionState> => {
  const raw = localStorage.getItem(storageKey);

  if (!raw) {
    return {};
  }

  try {
    const parsed = JSON.parse(raw) as Record<string, SubmissionState>;
    return Object.entries(parsed).reduce<Record<number, SubmissionState>>(
      (result, [key, value]) => {
        const appointmentId = Number(key);

        if (Number.isFinite(appointmentId)) {
          result[appointmentId] = {
            prescriptionSubmitted: Boolean(value?.prescriptionSubmitted),
            reportSubmitted: Boolean(value?.reportSubmitted),
          };
        }

        return result;
      },
      {},
    );
  } catch {
    return {};
  }
};

export const DoctorQueuePage = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<
    number | null
  >(null);
  const [errorState, setErrorState] = useState<{
    error?: unknown;
    message?: string;
  } | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [submittedByAppointment, setSubmittedByAppointment] = useState<
    Record<number, SubmissionState>
  >({});
  const storageKey = doctorSubmissionKey(user?.id);

  useEffect(() => {
    setSubmittedByAppointment(readPersistedSubmissions(storageKey));
  }, [storageKey]);

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(submittedByAppointment));
  }, [storageKey, submittedByAppointment]);

  const queueQuery = useQuery({
    queryKey: ["doctor", "queue"],
    queryFn: doctorApi.getQueue,
  });

  const prescriptionForm = useForm<PrescriptionFormValues>({
    resolver: zodResolver(prescriptionSchema),
    defaultValues: {
      medicineName: "",
      dosage: "",
      duration: "",
      notes: "",
    },
  });

  const reportForm = useForm<ReportFormValues>({
    resolver: zodResolver(reportSchema),
    defaultValues: {
      diagnosis: "",
      testRecommended: "",
      remarks: "",
    },
  });

  const markSubmitted = (appointmentId: number, key: keyof SubmissionState) => {
    setSubmittedByAppointment((current) => {
      const state = current[appointmentId] ?? defaultSubmissionState;
      return {
        ...current,
        [appointmentId]: {
          ...state,
          [key]: true,
        },
      };
    });
  };

  const createPrescriptionMutation = useMutation({
    mutationFn: ({
      appointmentId,
      values,
    }: {
      appointmentId: number;
      values: PrescriptionFormValues;
    }) =>
      prescriptionsApi.create(appointmentId, {
        medicines: [
          {
            name: values.medicineName,
            dosage: values.dosage,
            duration: values.duration,
          },
        ],
        notes: values.notes || undefined,
      }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["doctor", "queue"] });
      markSubmitted(variables.appointmentId, "prescriptionSubmitted");
      prescriptionForm.reset();
      setErrorState(null);
      setSuccessMessage("Prescription submitted successfully.");
    },
    onError: (error, variables) => {
      const presentation = getApiErrorPresentation(error, {
        resourceName: "Prescription",
        fallbackMessage: "Could not submit prescription.",
      });

      if (isDuplicateLikeError(error)) {
        markSubmitted(variables.appointmentId, "prescriptionSubmitted");
      }

      setSuccessMessage(null);
      setErrorState({ error, message: presentation.message });
    },
  });

  const createReportMutation = useMutation({
    mutationFn: ({
      appointmentId,
      values,
    }: {
      appointmentId: number;
      values: ReportFormValues;
    }) =>
      reportsApi.create(appointmentId, {
        diagnosis: values.diagnosis,
        testRecommended: values.testRecommended || undefined,
        remarks: values.remarks || undefined,
      }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["doctor", "queue"] });
      markSubmitted(variables.appointmentId, "reportSubmitted");
      reportForm.reset();
      setErrorState(null);
      setSuccessMessage("Report submitted successfully.");
    },
    onError: (error, variables) => {
      const presentation = getApiErrorPresentation(error, {
        resourceName: "Report",
        fallbackMessage: "Could not submit report.",
      });

      if (isDuplicateLikeError(error)) {
        markSubmitted(variables.appointmentId, "reportSubmitted");
      }

      setSuccessMessage(null);
      setErrorState({ error, message: presentation.message });
    },
  });

  const selectedQueueItem = useMemo(
    () =>
      queueQuery.data?.find(
        (item) => item.appointmentId === selectedAppointmentId,
      ) ?? null,
    [queueQuery.data, selectedAppointmentId],
  );

  const selectedSubmissionState = selectedQueueItem
    ? (submittedByAppointment[selectedQueueItem.appointmentId] ??
      defaultSubmissionState)
    : defaultSubmissionState;

  const canAddClinicalData = selectedQueueItem
    ? isSelectableStatus(selectedQueueItem.status)
    : false;
  const isPrescriptionBlocked =
    !canAddClinicalData || selectedSubmissionState.prescriptionSubmitted;
  const isReportBlocked =
    !canAddClinicalData || selectedSubmissionState.reportSubmitted;

  const onPrescriptionSubmit = async (values: PrescriptionFormValues) => {
    if (
      !selectedAppointmentId ||
      isPrescriptionBlocked ||
      createPrescriptionMutation.isPending
    ) {
      return;
    }

    await createPrescriptionMutation.mutateAsync({
      appointmentId: selectedAppointmentId,
      values,
    });
  };

  const onReportSubmit = async (values: ReportFormValues) => {
    if (
      !selectedAppointmentId ||
      isReportBlocked ||
      createReportMutation.isPending
    ) {
      return;
    }

    await createReportMutation.mutateAsync({
      appointmentId: selectedAppointmentId,
      values,
    });
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Doctor Queue"
        description="Select a queue item and add prescription/report using appointmentId for In Progress or Done statuses."
      />

      <p className="rounded border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600">
        Eligible statuses for doctor actions: <strong>In Progress</strong>,{" "}
        <strong>Done</strong>
      </p>

      {errorState ? (
        <ErrorState
          message={errorState.message}
          error={errorState.error}
          resourceName="Doctor Action"
        />
      ) : null}
      {successMessage ? (
        <p className="rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {successMessage}
        </p>
      ) : null}

      {queueQuery.isLoading ? (
        <LoadingState message="Loading today's queue..." />
      ) : null}
      {queueQuery.isError ? (
        <ErrorState
          message="Failed to load doctor queue."
          error={queueQuery.error}
          resourceName="Doctor Queue"
          onRetry={() => queueQuery.refetch()}
        />
      ) : null}
      {queueQuery.isSuccess && queueQuery.data.length === 0 ? (
        <EmptyState message="No queue items for today." />
      ) : null}

      {queueQuery.isSuccess && queueQuery.data.length > 0 ? (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-3 py-2 text-left font-medium text-slate-600">
                  Token
                </th>
                <th className="px-3 py-2 text-left font-medium text-slate-600">
                  Patient
                </th>
                <th className="px-3 py-2 text-left font-medium text-slate-600">
                  Status
                </th>
                <th className="px-3 py-2 text-left font-medium text-slate-600">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {queueQuery.data.map((item) => (
                <tr key={item.id}>
                  <td className="px-3 py-2 text-slate-700">
                    #{item.tokenNumber}
                  </td>
                  <td className="px-3 py-2 text-slate-700">
                    {item.patientName}
                  </td>
                  <td className="px-3 py-2">
                    <StatusBadge status={item.status} />
                  </td>
                  <td className="px-3 py-2">
                    <button
                      type="button"
                      disabled={!isSelectableStatus(item.status)}
                      onClick={() => {
                        setSelectedAppointmentId(item.appointmentId);
                        setErrorState(null);
                        setSuccessMessage(null);
                      }}
                      className={`rounded px-2 py-1 text-xs font-medium ${
                        selectedAppointmentId === item.appointmentId
                          ? "bg-brand-100 text-brand-700"
                          : "border border-slate-300 text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                      }`}
                    >
                      {selectedAppointmentId === item.appointmentId
                        ? "Selected"
                        : isSelectableStatus(item.status)
                          ? "Select"
                          : "Locked"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {selectedQueueItem ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">
              Add Prescription (Appointment #{selectedQueueItem.appointmentId})
            </h2>

            {!canAddClinicalData ? (
              <p className="mt-2 rounded border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
                Prescription can be added only for In Progress or Done queue
                status.
              </p>
            ) : null}

            {selectedSubmissionState.prescriptionSubmitted ? (
              <EmptyState message="Prescription already submitted for this appointment." />
            ) : (
              <form
                className="mt-3 space-y-3"
                onSubmit={prescriptionForm.handleSubmit(onPrescriptionSubmit)}
              >
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Medicine Name
                  </label>
                  <input
                    {...prescriptionForm.register("medicineName")}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:ring"
                  />
                  {prescriptionForm.formState.errors.medicineName ? (
                    <p className="mt-1 text-xs text-red-600">
                      {prescriptionForm.formState.errors.medicineName.message}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Dosage
                  </label>
                  <input
                    {...prescriptionForm.register("dosage")}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:ring"
                  />
                  {prescriptionForm.formState.errors.dosage ? (
                    <p className="mt-1 text-xs text-red-600">
                      {prescriptionForm.formState.errors.dosage.message}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Duration
                  </label>
                  <input
                    {...prescriptionForm.register("duration")}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:ring"
                  />
                  {prescriptionForm.formState.errors.duration ? (
                    <p className="mt-1 text-xs text-red-600">
                      {prescriptionForm.formState.errors.duration.message}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Notes (optional)
                  </label>
                  <textarea
                    {...prescriptionForm.register("notes")}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:ring"
                    rows={3}
                  />
                </div>

                <button
                  type="submit"
                  disabled={
                    createPrescriptionMutation.isPending ||
                    isPrescriptionBlocked
                  }
                  className="rounded bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {createPrescriptionMutation.isPending
                    ? "Saving..."
                    : "Add Prescription"}
                </button>
              </form>
            )}
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">
              Add Report (Appointment #{selectedQueueItem.appointmentId})
            </h2>

            {!canAddClinicalData ? (
              <p className="mt-2 rounded border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
                Report can be added only for In Progress or Done queue status.
              </p>
            ) : null}

            {selectedSubmissionState.reportSubmitted ? (
              <EmptyState message="Report already submitted for this appointment." />
            ) : (
              <form
                className="mt-3 space-y-3"
                onSubmit={reportForm.handleSubmit(onReportSubmit)}
              >
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Diagnosis
                  </label>
                  <input
                    {...reportForm.register("diagnosis")}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:ring"
                  />
                  {reportForm.formState.errors.diagnosis ? (
                    <p className="mt-1 text-xs text-red-600">
                      {reportForm.formState.errors.diagnosis.message}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Test Recommended (optional)
                  </label>
                  <input
                    {...reportForm.register("testRecommended")}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:ring"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Remarks (optional)
                  </label>
                  <textarea
                    {...reportForm.register("remarks")}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:ring"
                    rows={3}
                  />
                </div>

                <button
                  type="submit"
                  disabled={createReportMutation.isPending || isReportBlocked}
                  className="rounded bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {createReportMutation.isPending ? "Saving..." : "Add Report"}
                </button>
              </form>
            )}
          </section>
        </div>
      ) : null}
    </div>
  );
};
