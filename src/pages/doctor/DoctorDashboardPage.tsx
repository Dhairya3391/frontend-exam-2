import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { doctorApi } from "../../api/doctor.api";
import { EmptyState } from "../../components/common/EmptyState";
import { ErrorState } from "../../components/common/ErrorState";
import { LoadingState } from "../../components/common/LoadingState";
import { PageHeader } from "../../components/common/PageHeader";

export const DoctorDashboardPage = () => {
  const queueQuery = useQuery({
    queryKey: ["doctor", "queue"],
    queryFn: doctorApi.getQueue,
  });

  if (queueQuery.isLoading) {
    return <LoadingState message="Loading dashboard..." />;
  }

  if (queueQuery.isError) {
    return (
      <ErrorState
        message="Failed to load doctor dashboard."
        error={queueQuery.error}
        resourceName="Queue"
        onRetry={() => queueQuery.refetch()}
      />
    );
  }

  const queueEntries = queueQuery.data ?? [];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Doctor Dashboard"
        description="Review today's queue and add patient actions."
      />

      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <p className="text-xs uppercase text-slate-500">
          Today's Queue Entries
        </p>
        <p className="mt-2 text-lg font-semibold text-slate-900">
          {queueEntries.length}
        </p>
      </div>

      <Link
        to="/doctor/queue"
        className="inline-flex rounded bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600"
      >
        Open Doctor Queue
      </Link>

      {queueEntries.length === 0 ? (
        <EmptyState message="No queue items available for today." />
      ) : null}
    </div>
  );
};
