import { useQuery } from "@tanstack/react-query";
import { adminApi } from "../../api/admin.api";
import { ErrorState } from "../../components/common/ErrorState";
import { LoadingState } from "../../components/common/LoadingState";
import { PageHeader } from "../../components/common/PageHeader";

export const AdminDashboardPage = () => {
  const clinicQuery = useQuery({
    queryKey: ["admin", "clinic"],
    queryFn: adminApi.getClinic,
  });

  if (clinicQuery.isLoading) {
    return <LoadingState message="Loading clinic summary..." />;
  }

  if (clinicQuery.isError) {
    return (
      <ErrorState
        message="Failed to load clinic summary."
        error={clinicQuery.error}
        resourceName="Clinic"
        onRetry={() => clinicQuery.refetch()}
      />
    );
  }

  const clinic = clinicQuery.data;

  if (!clinic) {
    return (
      <ErrorState
        message="Clinic summary is unavailable."
        onRetry={() => clinicQuery.refetch()}
      />
    );
  }

  return (
    <div>
      <PageHeader
        title="Admin Dashboard"
        description="Clinic overview and aggregate counts for your assigned clinic."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs uppercase text-slate-500">Clinic Name</p>
          <p className="mt-2 text-lg font-semibold text-slate-900">
            {clinic.name}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs uppercase text-slate-500">Clinic Code</p>
          <p className="mt-2 text-lg font-semibold text-slate-900">
            {clinic.code}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs uppercase text-slate-500">Users</p>
          <p className="mt-2 text-lg font-semibold text-slate-900">
            {clinic.userCount}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs uppercase text-slate-500">Appointments</p>
          <p className="mt-2 text-lg font-semibold text-slate-900">
            {clinic.appointmentCount}
          </p>
        </div>
      </div>
    </div>
  );
};
