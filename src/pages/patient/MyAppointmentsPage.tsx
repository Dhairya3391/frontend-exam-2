import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { appointmentsApi } from "../../api/appointments.api";
import { ErrorState } from "../../components/common/ErrorState";
import { LoadingState } from "../../components/common/LoadingState";
import { EmptyState } from "../../components/common/EmptyState";
import { PageHeader } from "../../components/common/PageHeader";
import { StatusBadge } from "../../components/common/StatusBadge";

export const MyAppointmentsPage = () => {
  const appointmentsQuery = useQuery({
    queryKey: ["patient", "appointments"],
    queryFn: appointmentsApi.getMine,
  });

  return (
    <div className="space-y-4">
      <PageHeader
        title="My Appointments"
        description="Track token number and current status."
      />

      {appointmentsQuery.isLoading ? (
        <LoadingState message="Loading appointments..." />
      ) : null}
      {appointmentsQuery.isError ? (
        <ErrorState
          message="Failed to load appointments."
          error={appointmentsQuery.error}
          resourceName="Appointments"
          onRetry={() => appointmentsQuery.refetch()}
        />
      ) : null}

      {appointmentsQuery.isSuccess && appointmentsQuery.data.length === 0 ? (
        <EmptyState message="No appointments found." />
      ) : null}

      {appointmentsQuery.isSuccess && appointmentsQuery.data.length > 0 ? (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-3 py-2 text-left font-medium text-slate-600">
                  Date
                </th>
                <th className="px-3 py-2 text-left font-medium text-slate-600">
                  Time Slot
                </th>
                <th className="px-3 py-2 text-left font-medium text-slate-600">
                  Token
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
              {appointmentsQuery.data.map((appointment) => (
                <tr key={appointment.id}>
                  <td className="px-3 py-2 text-slate-700">
                    {appointment.appointmentDate}
                  </td>
                  <td className="px-3 py-2 text-slate-700">
                    {appointment.timeSlot}
                  </td>
                  <td className="px-3 py-2 text-slate-700">
                    #{appointment.queueEntry?.tokenNumber ?? "-"}
                  </td>
                  <td className="px-3 py-2">
                    <StatusBadge
                      status={
                        appointment.queueEntry?.status ?? appointment.status
                      }
                    />
                  </td>
                  <td className="px-3 py-2">
                    <Link
                      to={`/patient/appointments/${appointment.id}`}
                      className="rounded border border-slate-300 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
};
