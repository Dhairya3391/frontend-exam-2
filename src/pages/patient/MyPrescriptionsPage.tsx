import { useQuery } from "@tanstack/react-query";
import { prescriptionsApi } from "../../api/prescriptions.api";
import { EmptyState } from "../../components/common/EmptyState";
import { ErrorState } from "../../components/common/ErrorState";
import { LoadingState } from "../../components/common/LoadingState";
import { PageHeader } from "../../components/common/PageHeader";

export const MyPrescriptionsPage = () => {
  const prescriptionsQuery = useQuery({
    queryKey: ["patient", "prescriptions"],
    queryFn: prescriptionsApi.getMine,
  });

  return (
    <div className="space-y-4">
      <PageHeader
        title="My Prescriptions"
        description="Medicines and dosage instructions from doctors."
      />

      {prescriptionsQuery.isLoading ? (
        <LoadingState message="Loading prescriptions..." />
      ) : null}
      {prescriptionsQuery.isError ? (
        <ErrorState
          message="Failed to load prescriptions."
          error={prescriptionsQuery.error}
          resourceName="Prescriptions"
          onRetry={() => prescriptionsQuery.refetch()}
        />
      ) : null}
      {prescriptionsQuery.isSuccess && prescriptionsQuery.data.length === 0 ? (
        <EmptyState message="No prescriptions found." />
      ) : null}

      {prescriptionsQuery.isSuccess && prescriptionsQuery.data.length > 0 ? (
        <div className="space-y-3">
          {prescriptionsQuery.data.map((prescription) => (
            <article
              key={prescription.id}
              className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-slate-900">
                  Prescription #{prescription.id}
                </h2>
                <p className="text-xs text-slate-500">
                  Doctor: {prescription.doctor?.name ?? "N/A"}
                </p>
              </div>

              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-700">
                {prescription.medicines.map((medicine, index) => (
                  <li key={`${prescription.id}-${medicine.name}-${index}`}>
                    {medicine.name} - {medicine.dosage} - {medicine.duration}
                  </li>
                ))}
              </ul>

              <p className="mt-3 text-sm text-slate-600">
                Notes: {prescription.notes ?? "N/A"}
              </p>
            </article>
          ))}
        </div>
      ) : null}
    </div>
  );
};
