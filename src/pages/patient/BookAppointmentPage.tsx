import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { appointmentsApi } from "../../api/appointments.api";
import { ErrorState } from "../../components/common/ErrorState";
import { PageHeader } from "../../components/common/PageHeader";
import { todayApiDate } from "../../utils/date";
import { StatusBadge } from "../../components/common/StatusBadge";

const bookAppointmentSchema = z.object({
  appointmentDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD")
    .refine(
      (value) => value >= todayApiDate(),
      "Appointment date must be today or a future date",
    ),
  timeSlot: z
    .string()
    .regex(
      /^\d{2}:\d{2}-\d{2}:\d{2}$/,
      "Time slot must use HH:MM-HH:MM format",
    ),
});

type BookAppointmentFormValues = z.infer<typeof bookAppointmentSchema>;

export const BookAppointmentPage = () => {
  const queryClient = useQueryClient();
  const [submitError, setSubmitError] = useState<unknown | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BookAppointmentFormValues>({
    resolver: zodResolver(bookAppointmentSchema),
    defaultValues: {
      appointmentDate: todayApiDate(),
      timeSlot: "10:00-10:15",
    },
  });

  const createAppointmentMutation = useMutation({
    mutationFn: appointmentsApi.create,
    onSuccess: (appointment) => {
      queryClient.invalidateQueries({ queryKey: ["patient", "appointments"] });
      setSubmitError(null);
      setSuccessMessage(
        `Appointment booked successfully. Token #${appointment.queueEntry?.tokenNumber ?? "N/A"} (${appointment.queueEntry?.status ?? "queued"}).`,
      );
      reset({ appointmentDate: todayApiDate(), timeSlot: "10:00-10:15" });
    },
    onError: (error) => {
      setSubmitError(error);
      setSuccessMessage(null);
    },
  });

  const onSubmit = async (values: BookAppointmentFormValues) => {
    setSubmitError(null);
    await createAppointmentMutation.mutateAsync(values);
  };

  return (
    <div>
      <PageHeader
        title="Book Appointment"
        description="Create an appointment for today or a future date."
      />

      <div className="max-w-xl rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Appointment Date (YYYY-MM-DD)
            </label>
            <input
              type="date"
              min={todayApiDate()}
              {...register("appointmentDate")}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:ring"
            />
            {errors.appointmentDate ? (
              <p className="mt-1 text-xs text-red-600">
                {errors.appointmentDate.message}
              </p>
            ) : null}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Time Slot (HH:MM-HH:MM)
            </label>
            <input
              {...register("timeSlot")}
              placeholder="10:00-10:15"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:ring"
            />
            {errors.timeSlot ? (
              <p className="mt-1 text-xs text-red-600">
                {errors.timeSlot.message}
              </p>
            ) : null}
          </div>

          {submitError ? (
            <ErrorState
              message="Could not book appointment."
              error={submitError}
              resourceName="Appointment"
            />
          ) : null}

          {successMessage ? (
            <p className="rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
              {successMessage}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting || createAppointmentMutation.isPending}
            className="rounded bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {createAppointmentMutation.isPending
              ? "Booking..."
              : "Book Appointment"}
          </button>
        </form>
      </div>

      <div className="mt-4 text-sm text-slate-600">
        Queue status legend: <StatusBadge status="queued" />{" "}
        <StatusBadge status="in_progress" /> <StatusBadge status="done" />
      </div>
    </div>
  );
};
