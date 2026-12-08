import { Schema } from "mongoose";

/** ObjectId field required on all clinic-owned documents. */
export function requiredClinicIdRef() {
  return {
    type: Schema.Types.ObjectId,
    ref: "Clinic",
    required: true,
    index: true,
  } as const;
}

export function requiredPatientRef() {
  return {
    type: Schema.Types.ObjectId,
    ref: "Patient",
    required: true,
  } as const;
}