import "server-only";

import { redirect } from "next/navigation";
import type { UserRole } from "@/models/constants";
import { getSession } from "@/lib/auth/session";
import { hasRole } from "@/lib/auth/roles";
import type { SessionUser } from "@/types/auth";

export { hasRole } from "@/lib/auth/roles";

export async function requireSession(): Promise<SessionUser> {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  return session;
}

export async function requireRoles(roles: UserRole[]): Promise<SessionUser> {
  const session = await requireSession();
  if (!hasRole(session, roles)) {
    redirect("/dashboard?error=forbidden");
  }
  return session;
}

/** Mutations (imports, recovery, queue edits) — clinicians have read-only access. */
export async function requireStaffMutation(): Promise<SessionUser> {
  return requireRoles(["admin", "staff"]);
}