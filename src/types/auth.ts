import type { UserRole } from "@/models/constants";

export type SessionUser = {
  userId: string;
  clinicId: string;
  clinicSlug: string;
  clinicName: string;
  email: string;
  displayName: string;
  role: UserRole;
};

export type AuthActionState = {
  errors?: Record<string, string[]>;
  message?: string;
};