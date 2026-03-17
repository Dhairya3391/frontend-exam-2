import { Navigate, Outlet } from "react-router-dom";
import type { Role } from "../api/types";
import { useAuth } from "../hooks/useAuth";

export const RoleRoute = ({ allowedRoles }: { allowedRoles: Role[] }) => {
  const { role } = useAuth();

  if (!role) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
};
