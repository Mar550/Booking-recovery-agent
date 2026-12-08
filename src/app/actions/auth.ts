"use server";

import { redirect } from "next/navigation";
import {
  AuthError,
  loginUser,
  registerClinicAndAdmin,
} from "@/services/authService";
import {
  validateClinicSlug,
  validateEmail,
  validateName,
  validatePassword,
} from "@/lib/auth/validation";
import { clearSessionCookie, setSessionCookie } from "@/lib/auth/session";
import type { AuthActionState } from "@/types/auth";

export async function registerAction(
  _prev: AuthActionState | undefined,
  formData: FormData,
): Promise<AuthActionState | undefined> {
  const clinicName = String(formData.get("clinicName") ?? "");
  const displayName = String(formData.get("displayName") ?? "");
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  const errors: Record<string, string[]> = {};
  const clinicNameError = validateName(clinicName, "Clinic name");
  const displayNameError = validateName(displayName, "Your name");
  const emailError = validateEmail(email);
  const passwordError = validatePassword(password);

  if (clinicNameError) errors.clinicName = [clinicNameError];
  if (displayNameError) errors.displayName = [displayNameError];
  if (emailError) errors.email = [emailError];
  if (passwordError) errors.password = [passwordError];

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  try {
    const sessionUser = await registerClinicAndAdmin({
      clinicName,
      displayName,
      email,
      password,
    });
    await setSessionCookie(sessionUser);
  } catch (error) {
    if (error instanceof AuthError) {
      return { message: error.message };
    }
    throw error;
  }

  redirect("/dashboard");
}

export async function loginAction(
  _prev: AuthActionState | undefined,
  formData: FormData,
): Promise<AuthActionState | undefined> {
  const clinicSlug = String(formData.get("clinicSlug") ?? "");
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  const errors: Record<string, string[]> = {};
  const slugError = validateClinicSlug(clinicSlug);
  const emailError = validateEmail(email);
  if (!password) errors.password = ["Password is required."];
  if (slugError) errors.clinicSlug = [slugError];
  if (emailError) errors.email = [emailError];

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  try {
    const sessionUser = await loginUser({ clinicSlug, email, password });
    await setSessionCookie(sessionUser);
  } catch (error) {
    if (error instanceof AuthError) {
      return { message: error.message };
    }
    return { message: "Unable to sign in. Try again later." };
  }

  const from = String(formData.get("from") ?? "");
  redirect(from.startsWith("/") && !from.startsWith("//") ? from : "/dashboard");
}

export async function logoutAction(): Promise<void> {
  await clearSessionCookie();
  redirect("/login");
}