import type { HydratedDocument, Model, Schema, Types } from "mongoose";

export interface ClinicScoped {
  clinicId: Types.ObjectId;
}

export interface ClinicScopedStatics<T extends ClinicScoped> {
  forClinic(clinicId: Types.ObjectId | string): ReturnType<Model<T>["find"]>;
}

export function clinicIdRequiredIndex() {
  return { clinicId: 1 } as const;
}

/**
 * Helpers for tenant queries. Every clinic-owned read/write must filter by
 * `clinicId` from the authenticated session (never from client-supplied body alone).
 */
export function applyClinicScopePlugin<T extends ClinicScoped>(
  schema: Schema<T>,
): void {
  schema.statics.forClinic = function forClinic(
    clinicId: Types.ObjectId | string,
  ) {
    return this.find({ clinicId });
  };
}

export function assertSameClinic(
  record: Pick<ClinicScoped, "clinicId">,
  sessionClinicId: Types.ObjectId | string,
): void {
  if (record.clinicId.toString() !== sessionClinicId.toString()) {
    throw new Error("Cross-clinic access is not allowed");
  }
}

export type ClinicScopedDocument<T extends ClinicScoped> = HydratedDocument<T>;