import { Schema, type InferSchemaType, model, models } from "mongoose";
import { IMPORT_STATUSES, IMPORT_TYPES } from "./constants";
import {
  applyClinicScopePlugin,
  type ClinicScoped,
} from "./plugins/clinicScope";
import { requiredClinicIdRef } from "./schemas/objectId";

const importErrorSchema = new Schema(
  {
    row: { type: Number, required: true, min: 1 },
    field: { type: String, trim: true, maxlength: 64 },
    message: { type: String, required: true, trim: true, maxlength: 500 },
  },
  { _id: false },
);

const importHistorySchema = new Schema(
  {
    clinicId: requiredClinicIdRef(),
    importType: {
      type: String,
      enum: IMPORT_TYPES,
      required: true,
    },
    fileName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 255,
    },
    checksum: {
      type: String,
      required: true,
      trim: true,
      maxlength: 128,
    },
    status: {
      type: String,
      enum: IMPORT_STATUSES,
      required: true,
      default: "pending",
    },
    initiatedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    startedAt: { type: Date },
    completedAt: { type: Date },
    rowCounts: {
      total: { type: Number, min: 0, default: 0 },
      created: { type: Number, min: 0, default: 0 },
      updated: { type: Number, min: 0, default: 0 },
      skipped: { type: Number, min: 0, default: 0 },
      failed: { type: Number, min: 0, default: 0 },
    },
    errors: {
      type: [importErrorSchema],
      validate: {
        validator: (v: unknown[]) => v.length <= 100,
        message: "errors array is capped at 100 rows",
      },
      default: [],
    },
  },
  {
    timestamps: true,
    collection: "import_histories",
    suppressReservedKeysWarning: true,
  },
);

applyClinicScopePlugin(importHistorySchema);

importHistorySchema.index({ clinicId: 1, createdAt: -1 });
importHistorySchema.index({ clinicId: 1, status: 1 });
importHistorySchema.index(
  { clinicId: 1, importType: 1, checksum: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ["pending", "processing"] } },
  },
);

export type ImportHistoryDocument = InferSchemaType<
  typeof importHistorySchema
> &
  ClinicScoped;

const IMPORT_HISTORY_MODEL = "ImportHistory";

if (models[IMPORT_HISTORY_MODEL]) {
  delete models[IMPORT_HISTORY_MODEL];
}

export const ImportHistory = model(
  IMPORT_HISTORY_MODEL,
  importHistorySchema,
  "import_histories",
);