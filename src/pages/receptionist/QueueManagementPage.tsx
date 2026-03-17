import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queueApi } from "../../api/queue.api";
import type { QueueStatus } from "../../api/types";
import { EmptyState } from "../../components/common/EmptyState";
import { ErrorState } from "../../components/common/ErrorState";
import { LoadingState } from "../../components/common/LoadingState";
import { PageHeader } from "../../components/common/PageHeader";
import { StatusBadge } from "../../components/common/StatusBadge";
import { todayApiDate } from "../../utils/date";

const nextActions: Record<
  QueueStatus,
  { label: string; status: QueueStatus }[]
> = {
  waiting: [
    { label: "Start", status: "in_progress" },
    { label: "Skip", status: "skipped" },
  ],
  in_progress: [{ label: "Mark Done", status: "done" }],
  done: [],
  skipped: [],
};

export const QueueManagementPage = () => {
  const queryClient = useQueryClient();
  const [date, setDate] = useState(todayApiDate());
  const [updateError, setUpdateError] = useState<unknown | null>(null);

  const queueQuery = useQuery({
    queryKey: ["receptionist", "queue", date],
    queryFn: () => queueApi.getByDate(date),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: QueueStatus }) =>
      queueApi.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["receptionist", "queue", date],
      });
      setUpdateError(null);
    },
    onError: (error) => {
      setUpdateError(error);
    },
  });

  return (
    <div className="space-y-4">
      <PageHeader
        title="Queue Management"
        description="View queue by date and advance token statuses as patients are called."
      />

      <div className="max-w-xs">
        <label className="mb-1 block text-sm font-medium text-slate-700">
          Queue Date
        </label>
        <input
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:ring"
        />
      </div>

      {updateError ? (
        <ErrorState
          message="Could not update queue status."
          error={updateError}
          resourceName="Queue Entry"
        />
      ) : null}

      {queueQuery.isLoading ? (
        <LoadingState message="Loading queue..." />
      ) : null}
      {queueQuery.isError ? (
        <ErrorState
          message="Failed to load queue."
          error={queueQuery.error}
          resourceName="Queue"
          onRetry={() => queueQuery.refetch()}
        />
      ) : null}
      {queueQuery.isSuccess && queueQuery.data.length === 0 ? (
        <EmptyState message="No queue entries for this date." />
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
                  Phone
                </th>
                <th className="px-3 py-2 text-left font-medium text-slate-600">
                  Status
                </th>
                <th className="px-3 py-2 text-left font-medium text-slate-600">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {queueQuery.data.map((entry) => (
                <tr key={entry.id}>
                  <td className="px-3 py-2 text-slate-700">
                    #{entry.tokenNumber}
                  </td>
                  <td className="px-3 py-2 text-slate-700">
                    {entry.appointment?.patient?.name ?? "N/A"}
                  </td>
                  <td className="px-3 py-2 text-slate-700">
                    {entry.appointment?.patient?.phone ?? "N/A"}
                  </td>
                  <td className="px-3 py-2">
                    <StatusBadge status={entry.status} />
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex flex-wrap gap-2">
                      {nextActions[entry.status].map((action) => (
                        <button
                          key={action.status}
                          type="button"
                          disabled={updateMutation.isPending}
                          onClick={() =>
                            updateMutation.mutate({
                              id: entry.id,
                              status: action.status,
                            })
                          }
                          className="rounded border border-slate-300 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-70"
                        >
                          {action.label}
                        </button>
                      ))}
                    </div>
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
