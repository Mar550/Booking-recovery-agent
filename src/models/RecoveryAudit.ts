import { Schema, type InferSchemaType, model, models } from "mongoose";
import {
  applyClinicScopePlugin,
  type ClinicScoped,
} from "./plugins/clinicScope";
import { requiredClinicIdRef, requiredPatientRef } from "./schemas/objectId";

export const RECOVERY_AUDIT_ACTIONS = ["recovery_assigned"] as const;
export type RecoveryAuditAction = (typeof RECOVERY_AUDIT_ACTIONS)[number];

const recoveryAuditSchema = new Schema(
  {
    clinicId: requiredClinicIdRef(),
    action: {
      type: String,
      enum: RECOVERY_AUDIT_ACTIONS,
      required: true,
    },
    cancelledSlotId: {
      type: Schema.Types.ObjectId,
      ref: "CancelledSlot",
      required: true,
    },
    bookingId: {
      type: String,
      required: true,
      trim: true,
      maxlength: 128,
    },
    waitingListEntryId: {
      type: Schema.Types.ObjectId,
      ref: "WaitingListEntry",
      required: true,
    },
    patientId: requiredPatientRef(),
    patientRef: {
      type: String,
      required: true,
      maxlength: 36,
    },
    matchRank: {
      type: String,
      trim: true,
      maxlength: 32,
    },
    matchReason: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    performedByUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    performedByName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    staffNotes: {
      type: String,
      trim: true,
      maxlength: 500,
    },
  },
  { timestamps: true, collection: "recovery_audits" },
);

applyClinicScopePlugin(recoveryAuditSchema);

recoveryAuditSchema.index({ clinicId: 1, createdAt: -1 });
recoveryAuditSchema.index({ clinicId: 1, cancelledSlotId: 1 });
recoveryAuditSchema.index({ clinicId: 1, patientId: 1, createdAt: -1 });

export type RecoveryAuditDocument = InferSchemaType<typeof recoveryAuditSchema> &
  ClinicScoped;
export const RecoveryAudit =
  models.RecoveryAudit ??
  model("RecoveryAudit", recoveryAuditSchema, "recovery_audits");