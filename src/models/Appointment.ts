import { Schema, type InferSchemaType, model, models } from "mongoose";
import {
  ACTIVE_APPOINTMENT_STATUSES,
  APPOINTMENT_SOURCES,
  APPOINTMENT_STATUSES,
} from "./constants";
import {
  applyClinicScopePlugin,
  type ClinicScoped,
} from "./plugins/clinicScope";
import { requiredClinicIdRef, requiredPatientRef } from "./schemas/objectId";

const appointmentSchema = new Schema(
  {
    clinicId: requiredClinicIdRef(),
    patientId: requiredPatientRef(),
    patientRef: {
      type: String,
      required: true,
      maxlength: 36,
    },
    clinicianId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    slotStart: { type: Date, required: true },
    slotEnd: { type: Date, required: true },
    durationMinutes: {
      type: Number,
      required: true,
      min: 5,
      max: 480,
    },
    status: {
      type: String,
      enum: APPOINTMENT_STATUSES,
      required: true,
      default: "scheduled",
    },
    source: {
      type: String,
      enum: APPOINTMENT_SOURCES,
      required: true,
      default: "manual",
    },
    waitingListEntryId: {
      type: Schema.Types.ObjectId,
      ref: "WaitingListEntry",
    },
    matchId: {
      type: Schema.Types.ObjectId,
      ref: "Match",
    },
    cancellationReason: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    /**
     * Idempotency key for recovery workflows / imports (hash of clinic + slot + clinician + patient).
     */
    bookingKey: {
      type: String,
      required: true,
      maxlength: 128,
    },
  },
  { timestamps: true, collection: "appointments" },
);

appointmentSchema.pre("validate", function validateSlotRange() {
  if (this.slotStart && this.slotEnd && this.slotEnd <= this.slotStart) {
    throw new Error("slotEnd must be after slotStart");
  }
});

applyClinicScopePlugin(appointmentSchema);

/** No double-booking: one active appointment per clinician per slot start. */
appointmentSchema.index(
  { clinicId: 1, clinicianId: 1, slotStart: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: [...ACTIVE_APPOINTMENT_STATUSES] },
    },
  },
);

/** Patient cannot hold two active appointments at the same time in a clinic. */
appointmentSchema.index(
  { clinicId: 1, patientId: 1, slotStart: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: [...ACTIVE_APPOINTMENT_STATUSES] },
    },
  },
);

appointmentSchema.index({ clinicId: 1, bookingKey: 1 }, { unique: true });
appointmentSchema.index({ clinicId: 1, slotStart: 1, status: 1 });
appointmentSchema.index({ clinicId: 1, patientId: 1, slotStart: -1 });

export type AppointmentDocument = InferSchemaType<typeof appointmentSchema> &
  ClinicScoped;
export const Appointment =
  models.Appointment ?? model("Appointment", appointmentSchema, "appointments");