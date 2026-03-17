import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { queueApi } from "../../api/queue.api";
import { EmptyState } from "../../components/common/EmptyState";
import { ErrorState } from "../../components/common/ErrorState";
import { LoadingState } from "../../components/common/LoadingState";
import { PageHeader } from "../../components/common/PageHeader";
import { todayApiDate } from "../../utils/date";

export const ReceptionistDashboardPage = () => {
  const today = todayApiDate();

  const queueQuery = useQuery({
    queryKey: ["receptionist", "queue", today],
    queryFn: () => queueApi.getByDate(today),
  });

  if (queueQuery.isLoading) {
    return <LoadingState message="Loading dashboard..." />;
  }

  if (queueQuery.isError) {
    return (
      <ErrorState
        message="Failed to load receptionist dashboard."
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
        title="Receptionist Dashboard"
        description="Manage daily queue status and patient flow."
      />

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs uppercase text-slate-500">Today's Queue Date</p>
          <p className="mt-2 text-lg font-semibold text-slate-900">{today}</p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs uppercase text-slate-500">Queue Entries</p>
          <p className="mt-2 text-lg font-semibold text-slate-900">
            {queueEntries.length}
          </p>
        </div>
      </div>

      <Link
        to="/receptionist/queue"
        className="inline-flex rounded bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600"
      >
        Open Queue Management
      </Link>

      {queueEntries.length === 0 ? (
        <EmptyState message="No queue entries available for today." />
      ) : null}
    </div>
  );
};
