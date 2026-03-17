import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import type { Role } from "../../api/types";

type NavigationItem = {
  label: string;
  path: string;
};

const navigationByRole: Record<Role, NavigationItem[]> = {
  admin: [
    { label: "Dashboard", path: "/admin" },
    { label: "Users", path: "/admin/users" },
  ],
  patient: [
    { label: "Dashboard", path: "/patient" },
    { label: "Book Appointment", path: "/patient/book" },
    { label: "My Appointments", path: "/patient/appointments" },
    { label: "My Prescriptions", path: "/patient/prescriptions" },
    { label: "My Reports", path: "/patient/reports" },
  ],
  receptionist: [
    { label: "Dashboard", path: "/receptionist" },
    { label: "Queue Management", path: "/receptionist/queue" },
  ],
  doctor: [
    { label: "Dashboard", path: "/doctor" },
    { label: "Today Queue", path: "/doctor/queue" },
  ],
};

export const AppShell = () => {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  if (!role || !user) {
    return null;
  }

  const navigation = navigationByRole[role];

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <div>
            <p className="text-sm font-medium text-brand-700">
              Clinic Queue Management
            </p>
            <p className="text-xs text-slate-500">
              {user.clinicName} ({user.clinicCode})
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-medium text-slate-700">{user.name}</p>
              <p className="text-xs uppercase tracking-wide text-slate-500">
                {role}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate("/login", { replace: true });
              }}
              className="rounded border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[220px_1fr] lg:px-8">
        <aside className="rounded-lg border border-slate-200 bg-white p-3">
          <nav className="space-y-1">
            {navigation.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === `/${role}`}
                className={({ isActive }) =>
                  `block rounded-md px-3 py-2 text-sm font-medium ${
                    isActive
                      ? "bg-brand-100 text-brand-700"
                      : "text-slate-600 hover:bg-slate-100"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </aside>

        <main>
          <Outlet />
        </main>
      </div>
    </div>
  );
};
