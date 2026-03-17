import { useEffect } from "react";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { AppShell } from "../components/layout/AppShell";
import { ProtectedRoute } from "./ProtectedRoute";
import { RoleRoute } from "./RoleRoute";
import { roleHomePath } from "./roleHome";
import { LoginPage } from "../pages/auth/LoginPage";
import { UnauthorizedPage } from "../pages/shared/UnauthorizedPage";
import { NotFoundPage } from "../pages/shared/NotFoundPage";
import { AdminDashboardPage } from "../pages/admin/AdminDashboardPage";
import { AdminUsersPage } from "../pages/admin/AdminUsersPage";
import { PatientDashboardPage } from "../pages/patient/PatientDashboardPage";
import { BookAppointmentPage } from "../pages/patient/BookAppointmentPage";
import { MyAppointmentsPage } from "../pages/patient/MyAppointmentsPage";
import { AppointmentDetailPage } from "../pages/patient/AppointmentDetailPage";
import { MyPrescriptionsPage } from "../pages/patient/MyPrescriptionsPage";
import { MyReportsPage } from "../pages/patient/MyReportsPage";
import { ReceptionistDashboardPage } from "../pages/receptionist/ReceptionistDashboardPage";
import { QueueManagementPage } from "../pages/receptionist/QueueManagementPage";
import { DoctorDashboardPage } from "../pages/doctor/DoctorDashboardPage";
import { DoctorQueuePage } from "../pages/doctor/DoctorQueuePage";
import { API_FORBIDDEN_EVENT } from "../api/client";

const HomeRedirect = () => {
  const { isAuthenticated, role } = useAuth();

  if (!isAuthenticated || !role) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={roleHomePath(role)} replace />;
};

const LoginRedirect = () => {
  const { isAuthenticated, role } = useAuth();

  if (isAuthenticated && role) {
    return <Navigate to={roleHomePath(role)} replace />;
  }

  return <LoginPage />;
};

export const AppRouter = () => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleForbidden = () => {
      if (location.pathname !== "/unauthorized") {
        navigate("/unauthorized", { replace: true });
      }
    };

    window.addEventListener(API_FORBIDDEN_EVENT, handleForbidden);

    return () => {
      window.removeEventListener(API_FORBIDDEN_EVENT, handleForbidden);
    };
  }, [navigate, location.pathname]);

  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<LoginRedirect />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route element={<RoleRoute allowedRoles={["admin"]} />}>
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
          </Route>

          <Route element={<RoleRoute allowedRoles={["patient"]} />}>
            <Route path="/patient" element={<PatientDashboardPage />} />
            <Route path="/patient/book" element={<BookAppointmentPage />} />
            <Route
              path="/patient/appointments"
              element={<MyAppointmentsPage />}
            />
            <Route
              path="/patient/appointments/:appointmentId"
              element={<AppointmentDetailPage />}
            />
            <Route
              path="/patient/prescriptions"
              element={<MyPrescriptionsPage />}
            />
            <Route path="/patient/reports" element={<MyReportsPage />} />
          </Route>

          <Route element={<RoleRoute allowedRoles={["receptionist"]} />}>
            <Route
              path="/receptionist"
              element={<ReceptionistDashboardPage />}
            />
            <Route
              path="/receptionist/queue"
              element={<QueueManagementPage />}
            />
          </Route>

          <Route element={<RoleRoute allowedRoles={["doctor"]} />}>
            <Route path="/doctor" element={<DoctorDashboardPage />} />
            <Route path="/doctor/queue" element={<DoctorQueuePage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};
