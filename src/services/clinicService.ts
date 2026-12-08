import "server-only";

import connectDB from "@/lib/mongodb";
import { Clinic, type ClinicDocument } from "@/models/Clinic";
import type { SessionUser } from "@/types/auth";

export type ClinicSettingsInput = {
  name: string;
  defaultAppointmentMinutes: number;
  recoveryEnabled: boolean;
};

export async function getClinicForSession(
  session: SessionUser,
): Promise<ClinicDocument | null> {
  await connectDB();
  return Clinic.findById(session.clinicId);
}

export async function updateClinicSettings(
  session: SessionUser,
  input: ClinicSettingsInput,
): Promise<ClinicDocument> {
  await connectDB();

  const clinic = await Clinic.findOne({
    _id: session.clinicId,
    status: "active",
  });

  if (!clinic) {
    throw new Error("Clinic not found.");
  }

  clinic.name = input.name.trim();
  clinic.settings.defaultAppointmentMinutes = input.defaultAppointmentMinutes;
  clinic.settings.recoveryEnabled = input.recoveryEnabled;

  await clinic.save();
  return clinic;
}