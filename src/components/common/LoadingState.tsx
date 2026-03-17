export const LoadingState = ({
  message = "Loading...",
}: {
  message?: string;
}) => (
  <div className="rounded-lg border border-slate-200 bg-white p-6 text-center text-slate-600 shadow-sm">
    {message}
  </div>
);
