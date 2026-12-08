import { Schema, type InferSchemaType, model, models } from "mongoose";
import { MATCH_STATUSES } from "./constants";
import {
  applyClinicScopePlugin,
  type ClinicScoped,
} from "./plugins/clinicScope";
import { requiredClinicIdRef, requiredPatientRef } from "./schemas/objectId";

const matchSchema = new Schema(
  {
    clinicId: requiredClinicIdRef(),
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
    proposedClinicianId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    proposedSlotStart: { type: Date, required: true },
    proposedSlotEnd: { type: Date, required: true },
    score: {
      type: Number,
      required: true,
      min: 0,
      max: 1,
    },
    algorithmVersion: {
      type: String,
      required: true,
      trim: true,
      maxlength: 32,
    },
    status: {
      type: String,
      enum: MATCH_STATUSES,
      required: true,
      default: "proposed",
    },
    appointmentId: {
      type: Schema.Types.ObjectId,
      ref: "Appointment",
    },
    decidedAt: { type: Date },
    expiresAt: { type: Date },
    rationale: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
  },
  { timestamps: true, collection: "matches" },
);

applyClinicScopePlugin(matchSchema);

matchSchema.index({ clinicId: 1, waitingListEntryId: 1, status: 1 });
matchSchema.index({ clinicId: 1, status: 1, proposedSlotStart: 1 });
matchSchema.index(
  {
    clinicId: 1,
    waitingListEntryId: 1,
    proposedClinicianId: 1,
    proposedSlotStart: 1,
  },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ["proposed", "accepted"] } },
  },
);

export type MatchDocument = InferSchemaType<typeof matchSchema> & ClinicScoped;
export const Match = models.Match ?? model("Match", matchSchema, "matches");