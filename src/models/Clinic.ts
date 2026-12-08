import { Schema, type InferSchemaType, model, models } from "mongoose";
import { CLINIC_STATUSES } from "./constants";

const clinicSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 64,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },
    timezone: {
      type: String,
      required: true,
      default: "UTC",
      trim: true,
    },
    status: {
      type: String,
      enum: CLINIC_STATUSES,
      required: true,
      default: "active",
    },
    settings: {
      defaultAppointmentMinutes: {
        type: Number,
        min: 5,
        max: 480,
        default: 30,
      },
      recoveryEnabled: { type: Boolean, default: true },
    },
  },
  { timestamps: true, collection: "clinics" },
);

clinicSchema.index({ slug: 1 }, { unique: true });
clinicSchema.index({ status: 1 });

export type ClinicDocument = InferSchemaType<typeof clinicSchema>;
export type ClinicModel = typeof Clinic;

export const Clinic =
  models.Clinic ?? model("Clinic", clinicSchema, "clinics");