import { getApiErrorPresentation } from "../../api/errors";

type ErrorStateProps = {
  message?: string;
  error?: unknown;
  resourceName?: string;
  onRetry?: () => void;
};

const toneStyles = {
  error: {
    box: "border-red-200 bg-red-50 text-red-700",
    button: "bg-red-600 hover:bg-red-700",
  },
  warning: {
    box: "border-amber-200 bg-amber-50 text-amber-700",
    button: "bg-amber-600 hover:bg-amber-700",
  },
  neutral: {
    box: "border-slate-200 bg-slate-50 text-slate-700",
    button: "bg-slate-700 hover:bg-slate-800",
  },
} as const;

export const ErrorState = ({
  message,
  error,
  resourceName,
  onRetry,
}: ErrorStateProps) => {
  const presentation = error
    ? getApiErrorPresentation(error, {
        resourceName,
        fallbackMessage: message,
      })
    : {
        title: "Request Failed",
        message: message ?? "Something went wrong.",
        tone: "error" as const,
      };

  const styles = toneStyles[presentation.tone];

  return (
    <div className={`rounded-lg border p-6 shadow-sm ${styles.box}`}>
      <p className="text-sm font-semibold">{presentation.title}</p>
      <p className="mt-1 text-sm">{presentation.message}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className={`mt-3 rounded px-3 py-1.5 text-sm font-medium text-white ${styles.button}`}
        >
          Retry
        </button>
      ) : null}
    </div>
  );
};
