import { Link } from "react-router-dom";

export const UnauthorizedPage = () => (
  <div className="mx-auto max-w-lg rounded-lg border border-amber-200 bg-amber-50 p-8 text-center shadow-sm">
    <h1 className="text-2xl font-semibold text-amber-800">Unauthorized</h1>
    <p className="mt-2 text-sm text-amber-700">
      You do not have permission to access this route with your current role.
    </p>
    <Link
      to="/"
      className="mt-4 inline-flex rounded bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700"
    >
      Go to Home
    </Link>
  </div>
);
