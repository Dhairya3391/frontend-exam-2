import { useQuery } from "@tanstack/react-query";
import { reportsApi } from "../../api/reports.api";
import { EmptyState } from "../../components/common/EmptyState";
import { ErrorState } from "../../components/common/ErrorState";
import { LoadingState } from "../../components/common/LoadingState";
import { PageHeader } from "../../components/common/PageHeader";

export const MyReportsPage = () => {
  const reportsQuery = useQuery({
    queryKey: ["patient", "reports"],
    queryFn: reportsApi.getMine,
  });

  return (
    <div className="space-y-4">
      <PageHeader
        title="My Reports"
        description="Diagnosis and test recommendations from doctors."
      />

      {reportsQuery.isLoading ? (
        <LoadingState message="Loading reports..." />
      ) : null}
      {reportsQuery.isError ? (
        <ErrorState
          message="Failed to load reports."
          error={reportsQuery.error}
          resourceName="Reports"
          onRetry={() => reportsQuery.refetch()}
        />
      ) : null}
      {reportsQuery.isSuccess && reportsQuery.data.length === 0 ? (
        <EmptyState message="No reports found." />
      ) : null}

      {reportsQuery.isSuccess && reportsQuery.data.length > 0 ? (
        <div className="space-y-3">
          {reportsQuery.data.map((report) => (
            <article
              key={report.id}
              className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-slate-900">
                  Report #{report.id}
                </h2>
                <p className="text-xs text-slate-500">
                  Doctor: {report.doctor?.name ?? "N/A"}
                </p>
              </div>

              <p className="mt-3 text-sm text-slate-700">
                <span className="font-medium">Diagnosis:</span>{" "}
                {report.diagnosis}
              </p>
              <p className="mt-1 text-sm text-slate-700">
                <span className="font-medium">Test Recommended:</span>{" "}
                {report.testRecommended ?? "N/A"}
              </p>
              <p className="mt-1 text-sm text-slate-700">
                <span className="font-medium">Remarks:</span>{" "}
                {report.remarks ?? "N/A"}
              </p>
            </article>
          ))}
        </div>
      ) : null}
    </div>
  );
};
