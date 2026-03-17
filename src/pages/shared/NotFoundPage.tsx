import { Link } from "react-router-dom";

export const NotFoundPage = () => (
  <div className="mx-auto max-w-lg rounded-lg border border-slate-200 bg-white p-8 text-center shadow-sm">
    <h1 className="text-2xl font-semibold text-slate-900">Page not found</h1>
    <p className="mt-2 text-sm text-slate-600">
      The page you are looking for does not exist.
    </p>
    <Link
      to="/"
      className="mt-4 inline-flex rounded bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
    >
      Go to Home
    </Link>
  </div>
);
