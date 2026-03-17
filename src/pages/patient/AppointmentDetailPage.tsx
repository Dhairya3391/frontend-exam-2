import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { appointmentsApi } from "../../api/appointments.api";
import { ErrorState } from "../../components/common/ErrorState";
import { LoadingState } from "../../components/common/LoadingState";
import { EmptyState } from "../../components/common/EmptyState";
import { PageHeader } from "../../components/common/PageHeader";
import { StatusBadge } from "../../components/common/StatusBadge";

export const AppointmentDetailPage = () => {
  const params = useParams();
  const appointmentId = Number(params.appointmentId);

  const detailQuery = useQuery({
    queryKey: ["patient", "appointment", appointmentId],
    queryFn: () => appointmentsApi.getById(appointmentId),
    enabled: Number.isFinite(appointmentId) && appointmentId > 0,
  });

  if (!appointmentId || Number.isNaN(appointmentId)) {
    return <ErrorState message="Invalid appointment ID." />;
  }

  if (detailQuery.isLoading) {
    return <LoadingState message="Loading appointment details..." />;
  }

  if (detailQuery.isError || !detailQuery.data) {
    return (
      <ErrorState
        message="Failed to load appointment details."
        error={detailQuery.error}
        resourceName="Appointment"
        onRetry={() => detailQuery.refetch()}
      />
    );
  }

  const appointment = detailQuery.data;
  const medicines = appointment.prescription?.medicines ?? [];
  const prescriptionNotes = appointment.prescription?.notes;
  const diagnosis = appointment.report?.diagnosis;
  const testRecommended = appointment.report?.testRecommended;
  const remarks = appointment.report?.remarks;

  return (
    <div className="space-y-4">
      <PageHeader
        title={`Appointment #${appointment.id}`}
        description="Detailed view with linked prescription/report data."
      />

      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <p className="text-xs uppercase text-slate-500">Date</p>
            <p className="text-sm font-medium text-slate-800">
              {appointment.appointmentDate}
            </p>
          </div>
          <div>
            <p className="text-xs uppercase text-slate-500">Time Slot</p>
            <p className="text-sm font-medium text-slate-800">
              {appointment.timeSlot}
            </p>
          </div>
          <div>
            <p className="text-xs uppercase text-slate-500">Token Number</p>
            <p className="text-sm font-medium text-slate-800">
              #{appointment.queueEntry?.tokenNumber ?? "-"}
            </p>
          </div>
          <div>
            <p className="text-xs uppercase text-slate-500">Queue Status</p>
            <StatusBadge
              status={appointment.queueEntry?.status ?? appointment.status}
            />
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">
            Prescription
          </h2>
          {medicines.length === 0 && !prescriptionNotes ? (
            <EmptyState message="No prescription available for this appointment." />
          ) : (
            <>
              {medicines.length > 0 ? (
                <ul className="mt-3 space-y-2">
                  {medicines.map((medicine, index) => (
                    <li
                      key={`${appointment.id}-${medicine.name}-${index}`}
                      className="rounded border border-slate-200 bg-slate-50 p-3"
                    >
                      <p className="text-sm font-semibold text-slate-800">
                        {medicine.name}
                      </p>
                      <p className="mt-1 text-xs text-slate-600">
                        Dosage: {medicine.dosage}
                      </p>
                      <p className="text-xs text-slate-600">
                        Duration: {medicine.duration}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : null}
              <p className="mt-3 text-sm text-slate-700">
                <span className="font-medium">Notes:</span>{" "}
                {prescriptionNotes ?? "N/A"}
              </p>
            </>
          )}
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Report</h2>
          {!diagnosis && !testRecommended && !remarks ? (
            <EmptyState message="No report available for this appointment." />
          ) : (
            <div className="mt-3 space-y-2 rounded border border-slate-200 bg-slate-50 p-3">
              <p className="text-sm text-slate-700">
                <span className="font-medium">Diagnosis:</span>{" "}
                {diagnosis ?? "N/A"}
              </p>
              <p className="text-sm text-slate-700">
                <span className="font-medium">Tests Recommended:</span>{" "}
                {testRecommended ?? "N/A"}
              </p>
              <p className="text-sm text-slate-700">
                <span className="font-medium">Remarks:</span> {remarks ?? "N/A"}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
