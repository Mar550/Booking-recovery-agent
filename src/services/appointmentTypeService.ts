import "server-only";

import connectDB from "@/lib/mongodb";
import { withClinicFilter } from "@/lib/db/clinicQuery";
import { DEFAULT_APPOINTMENT_TYPES } from "@/constants/defaultAppointmentTypes";
import { AppointmentTypeCatalog } from "@/models/AppointmentTypeCatalog";

import type { AppointmentTypeOption } from "@/types/appointment-types";

export type { AppointmentTypeOption } from "@/types/appointment-types";

export async function syncDefaultAppointmentTypes(clinicId: string): Promise<void> {
  await connectDB();
  const defaultCodes = new Set(DEFAULT_APPOINTMENT_TYPES.map((t) => t.code));

  for (const type of DEFAULT_APPOINTMENT_TYPES) {
    await AppointmentTypeCatalog.updateOne(
      { clinicId, code: type.code },
      {
        $set: {
          label: type.label,
          sortOrder: type.sortOrder,
          active: true,
        },
        $setOnInsert: { clinicId, code: type.code },
      },
      { upsert: true },
    );
  }

  await AppointmentTypeCatalog.updateMany(
    { clinicId, code: { $nin: [...defaultCodes] } },
    { $set: { active: false } },
  );
}

/** @deprecated use syncDefaultAppointmentTypes */
export async function ensureDefaultAppointmentTypes(
  clinicId: string,
): Promise<void> {
  await syncDefaultAppointmentTypes(clinicId);
}

export async function listAppointmentTypeOptions(
  clinicId: string,
): Promise<AppointmentTypeOption[]> {
  await connectDB();
  await syncDefaultAppointmentTypes(clinicId);

  const docs = await AppointmentTypeCatalog.find(
    withClinicFilter(clinicId, { active: true }),
  )
    .sort({ sortOrder: 1, label: 1 })
    .lean();

  return docs.map((doc) => ({
    code: doc.code,
    label: doc.label,
  }));
}

export async function isAppointmentTypeAllowed(
  clinicId: string,
  code: string,
): Promise<boolean> {
  await connectDB();
  await syncDefaultAppointmentTypes(clinicId);
  const normalized = code.trim().toLowerCase();
  if (!normalized) return false;

  const found = await AppointmentTypeCatalog.findOne(
    withClinicFilter(clinicId, { code: normalized, active: true }),
  ).lean();
  return Boolean(found);
}