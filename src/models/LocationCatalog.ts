import { Schema, type InferSchemaType, model, models } from "mongoose";
import {
  applyClinicScopePlugin,
  type ClinicScoped,
} from "./plugins/clinicScope";
import { requiredClinicIdRef } from "./schemas/objectId";

const locationCatalogSchema = new Schema(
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
  { timestamps: true, collection: "location_catalog" },
);

applyClinicScopePlugin(locationCatalogSchema);

locationCatalogSchema.index({ clinicId: 1, code: 1 }, { unique: true });
locationCatalogSchema.index({ clinicId: 1, active: 1, sortOrder: 1 });

export type LocationCatalogDocument = InferSchemaType<
  typeof locationCatalogSchema
> &
  ClinicScoped;

export const LocationCatalog =
  models.LocationCatalog ??
  model("LocationCatalog", locationCatalogSchema, "location_catalog");