import type { Model, Types } from "mongoose";
import type { ClinicScoped } from "@/models/plugins/clinicScope";

type ClinicOwnedFilter = Record<string, unknown> & { clinicId: Types.ObjectId | string };

/**
 * Merge `clinicId` into every filter so a clinic cannot read or mutate another
 * tenant's documents. Always derive `clinicId` from the authenticated session.
 */
export function withClinicFilter(
  clinicId: Types.ObjectId | string,
  filter: Record<string, unknown> = {},
): ClinicOwnedFilter {
  return { ...filter, clinicId };
}

export async function findForClinic<T extends ClinicScoped>(
  model: Model<T>,
  clinicId: Types.ObjectId | string,
  filter: Record<string, unknown> = {},
) {
  return model.find(withClinicFilter(clinicId, filter));
}

export async function findOneForClinic<T extends ClinicScoped>(
  model: Model<T>,
  clinicId: Types.ObjectId | string,
  filter: Record<string, unknown>,
) {
  return model.findOne(withClinicFilter(clinicId, filter));
}