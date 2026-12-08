import "server-only";

import connectDB from "@/lib/mongodb";
import { withClinicFilter } from "@/lib/db/clinicQuery";
import { DEFAULT_LOCATIONS } from "@/constants/defaultLocations";
import { LocationCatalog } from "@/models/LocationCatalog";
import type { LocationOption } from "@/types/locations";

export type { LocationOption } from "@/types/locations";

async function upsertDefaults(clinicId: string): Promise<void> {
  const defaultCodes = new Set(DEFAULT_LOCATIONS.map((l) => l.code));

  for (const loc of DEFAULT_LOCATIONS) {
    await LocationCatalog.updateOne(
      { clinicId, code: loc.code },
      {
        $set: {
          label: loc.label,
          sortOrder: loc.sortOrder,
          active: true,
        },
        $setOnInsert: { clinicId, code: loc.code },
      },
      { upsert: true },
    );
  }

  await LocationCatalog.updateMany(
    { clinicId, code: { $nin: [...defaultCodes] } },
    { $set: { active: false } },
  );
}

export async function syncDefaultLocations(clinicId: string): Promise<void> {
  await connectDB();
  await upsertDefaults(clinicId);
}

export async function listLocationOptions(
  clinicId: string,
): Promise<LocationOption[]> {
  await connectDB();
  await syncDefaultLocations(clinicId);

  const docs = await LocationCatalog.find(
    withClinicFilter(clinicId, { active: true }),
  )
    .sort({ sortOrder: 1, label: 1 })
    .lean();

  return docs.map((doc) => ({
    code: doc.code,
    label: doc.label,
  }));
}

export async function isLocationAllowed(
  clinicId: string,
  code: string,
): Promise<boolean> {
  await connectDB();
  await syncDefaultLocations(clinicId);
  const normalized = code.trim().toLowerCase();
  if (!normalized) return false;

  const found = await LocationCatalog.findOne(
    withClinicFilter(clinicId, { code: normalized, active: true }),
  ).lean();
  return Boolean(found);
}

export async function validateLocationCodes(
  clinicId: string,
  codes: string[],
): Promise<boolean> {
  for (const code of codes) {
    if (!(await isLocationAllowed(clinicId, code))) return false;
  }
  return true;
}