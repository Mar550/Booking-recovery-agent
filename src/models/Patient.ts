import { Schema, type InferSchemaType, model, models } from "mongoose";
import crypto from "node:crypto";
import { PATIENT_STATUSES } from "./constants";
import {
  applyClinicScopePlugin,
  type ClinicScoped,
} from "./plugins/clinicScope";
import { requiredClinicIdRef } from "./schemas/objectId";

/**
 * PII lives only on Patient. Other collections reference `patientId` /
 * `patientRef` — never copy name, email, or phone into operational documents.
 */
const patientSchema = new Schema(
  {
    clinicId: requiredClinicIdRef(),
    /** Opaque, shareable identifier (logs, support tickets, cross-service refs). */
    patientRef: {
      type: String,
      required: true,
      trim: true,
      maxlength: 36,
      default: () => crypto.randomUUID(),
    },
    /**
     * Stable hash for deduplicating imports without storing raw contact in indexes.
     * e.g. SHA-256(clinicId + normalizedEmailOrPhone).
     */
    contactFingerprint: {
      type: String,
      required: true,
      maxlength: 128,
    },
    status: {
      type: String,
      enum: PATIENT_STATUSES,
      required: true,
      default: "active",
    },
    pii: {
      fullName: { type: String, trim: true, maxlength: 160 },
      email: {
        type: String,
        trim: true,
        lowercase: true,
        maxlength: 320,
      },
      phone: { type: String, trim: true, maxlength: 32 },
    },
    preferences: {
      contactChannel: {
        type: String,
        enum: ["email", "sms", "phone", "none"],
        default: "email",
      },
      locale: { type: String, trim: true, maxlength: 16, default: "en" },
    },
    mergedIntoPatientId: {
      type: Schema.Types.ObjectId,
      ref: "Patient",
    },
  },
  { timestamps: true, collection: "patients" },
);

applyClinicScopePlugin(patientSchema);

patientSchema.index({ clinicId: 1, patientRef: 1 }, { unique: true });
patientSchema.index(
  { clinicId: 1, contactFingerprint: 1 },
  { unique: true, partialFilterExpression: { status: "active" } },
);
patientSchema.index({ clinicId: 1, status: 1 });

export type PatientDocument = InferSchemaType<typeof patientSchema> & ClinicScoped;
export const Patient =
  models.Patient ?? model("Patient", patientSchema, "patients");