import { Schema, type InferSchemaType, model, models } from "mongoose";
import {
  applyClinicScopePlugin,
  type ClinicScoped,
} from "./plugins/clinicScope";
import { requiredClinicIdRef } from "./schemas/objectId";

const appointmentTypeCatalogSchema = new Schema(
  {
    clinicId: requiredClinicIdRef(),
    code: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 64,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },
    label: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    active: {
      type: Boolean,
      required: true,
      default: true,
    },
    sortOrder: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  { timestamps: true, collection: "appointment_types" },
);

applyClinicScopePlugin(appointmentTypeCatalogSchema);

appointmentTypeCatalogSchema.index(
  { clinicId: 1, code: 1 },
  { unique: true },
);
appointmentTypeCatalogSchema.index({ clinicId: 1, active: 1, sortOrder: 1 });

export type AppointmentTypeCatalogDocument = InferSchemaType<
  typeof appointmentTypeCatalogSchema
> &
  ClinicScoped;

export const AppointmentTypeCatalog =
  models.AppointmentTypeCatalog ??
  model(
    "AppointmentTypeCatalog",
    appointmentTypeCatalogSchema,
    "appointment_types",
  );