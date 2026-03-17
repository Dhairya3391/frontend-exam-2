import { Link } from "react-router-dom";
import { PageHeader } from "../../components/common/PageHeader";

const actions = [
  {
    title: "Book Appointment",
    path: "/patient/book",
    description: "Create a new appointment and queue token.",
  },
  {
    title: "My Appointments",
    path: "/patient/appointments",
    description: "Track queue token and appointment status.",
  },
  {
    title: "My Prescriptions",
    path: "/patient/prescriptions",
    description: "View medicines prescribed by doctors.",
  },
  {
    title: "My Reports",
    path: "/patient/reports",
    description: "View diagnosis and test recommendations.",
  },
];

export const PatientDashboardPage = () => {
  return (
    <div>
      <PageHeader
        title="Patient Dashboard"
        description="Manage appointments and medical records."
      />

      <div className="grid gap-4 md:grid-cols-2">
        {actions.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm transition hover:border-brand-100 hover:shadow"
          >
            <h2 className="text-base font-semibold text-slate-900">
              {item.title}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{item.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
};
