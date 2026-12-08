"use server";

import { revalidatePath } from "next/cache";
import { requireRoles } from "@/lib/auth/access";
import { updateClinicSettings } from "@/services/clinicService";
import type { AuthActionState } from "@/types/auth";

export async function updateClinicSettingsAction(
  _prev: AuthActionState | undefined,
  formData: FormData,
): Promise<AuthActionState | undefined> {
  const session = await requireRoles(["admin"]);

  const name = String(formData.get("name") ?? "");
  const defaultAppointmentMinutes = Number(
    formData.get("defaultAppointmentMinutes") ?? 30,
  );
  const recoveryEnabled = formData.get("recoveryEnabled") === "on";

  const errors: Record<string, string[]> = {};
  if (name.trim().length < 2) {
    errors.name = ["Clinic name must be at least 2 characters."];
  }
  if (
    !Number.isFinite(defaultAppointmentMinutes) ||
    defaultAppointmentMinutes < 5 ||
    defaultAppointmentMinutes > 480
  ) {
    errors.defaultAppointmentMinutes = ["Use a value between 5 and 480."];
  }

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  await updateClinicSettings(session, {
    name,
    defaultAppointmentMinutes,
    recoveryEnabled,
  });

  revalidatePath("/settings");
  revalidatePath("/dashboard");
  return { message: "Settings saved." };
}