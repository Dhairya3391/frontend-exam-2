const statusClasses: Record<string, string> = {
  waiting: "bg-amber-100 text-amber-700",
  in_progress: "bg-blue-100 text-blue-700",
  done: "bg-emerald-100 text-emerald-700",
  skipped: "bg-slate-200 text-slate-700",
  queued: "bg-cyan-100 text-cyan-700",
  scheduled: "bg-indigo-100 text-indigo-700",
  cancelled: "bg-rose-100 text-rose-700",
};

const formatStatus = (value: string) =>
  value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char: string) => char.toUpperCase());

export const StatusBadge = ({ status }: { status: string }) => (
  <span
    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusClasses[status] ?? "bg-slate-100 text-slate-700"}`}
  >
    {formatStatus(status)}
  </span>
);
