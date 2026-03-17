import type { Role } from "../api/types";

export const roleHomePath = (role: Role): string => {
  switch (role) {
    case "admin":
      return "/admin";
    case "patient":
      return "/patient";
    case "receptionist":
      return "/receptionist";
    case "doctor":
      return "/doctor";
    default:
      return "/login";
  }
};
