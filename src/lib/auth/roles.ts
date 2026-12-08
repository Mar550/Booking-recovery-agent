import type { UserRole } from "@/models/constants";
import type { SessionUser } from "@/types/auth";

export function hasRole(user: SessionUser, roles: UserRole[]): boolean {
  return roles.includes(user.role);
}