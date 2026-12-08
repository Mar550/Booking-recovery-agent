import { Schema, type InferSchemaType, model, models } from "mongoose";
import { CANCELLED_SLOT_STATUSES } from "./constants";
import {
  applyClinicScopePlugin,
  type ClinicScoped,
} from "./plugins/clinicScope";
import { requiredClinicIdRef } from "./schemas/objectId";

const cancelledSlotSchema = new Schema(
  {
    clinicId: requiredClinicIdRef(),
    /** Original booking reference from the source system. */
    bookingId: {
      type: String,
      required: true,
      trim: true,
      maxlength: 128,
    },
    location: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    slotStart: { type: Date, required: true },
    slotEnd: { type: Date, required: true },
    durationMinutes: {
      type: Number,
      required: true,
      min: 5,
      max: 480,
    },
    appointmentType: {
      type: String,
      required: true,
      trim: true,
      maxlength: 64,
    },
    status: {
      type: String,
      enum: CANCELLED_SLOT_STATUSES,
      required: true,
      default: "cancelled",
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 500,
    },
  },
  { timestamps: true, collection: "cancelled_slots" },
);

cancelledSlotSchema.pre("validate", function validateSlotRange() {
  if (this.slotStart && this.slotEnd && this.slotEnd <= this.slotStart) {
    throw new Error("slotEnd must be after slotStart");
  }
});

applyClinicScopePlugin(cancelledSlotSchema);

cancelledSlotSchema.index({ clinicId: 1, bookingId: 1 }, { unique: true });
cancelledSlotSchema.index({ clinicId: 1, status: 1, slotStart: 1 });
cancelledSlotSchema.index({ clinicId: 1, location: 1, slotStart: 1 });

export type CancelledSlotDocument = InferSchemaType<typeof cancelledSlotSchema> &
  ClinicScoped;
export const CancelledSlot =
  models.CancelledSlot ??
  model("CancelledSlot", cancelledSlotSchema, "cancelled_slots");