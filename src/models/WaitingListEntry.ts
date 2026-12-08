import { Schema, type InferSchemaType, model, models } from "mongoose";
import {
  PREFERRED_TIME_SLOTS,
  PREFERRED_WEEKDAYS,
  WAITING_LIST_STATUSES,
} from "./constants";
import {
  CLOCK_TIME_RE,
  ISO_DATE_RE,
} from "@/utils/waitingListPreferenceFormat";
import {
  applyClinicScopePlugin,
  type ClinicScoped,
} from "./plugins/clinicScope";
import { requiredClinicIdRef, requiredPatientRef } from "./schemas/objectId";

const waitingListEntrySchema = new Schema(
  {
    clinicId: requiredClinicIdRef(),
    patientId: requiredPatientRef(),
    patientRef: {
      type: String,
      required: true,
      maxlength: 36,
    },
    preferredLocation: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    alternativeLocations: {
      type: [String],
      default: [],
      validate: {
        validator: (v: string[]) => v.length <= 20,
        message: "alternativeLocations limited to 20 items",
      },
    },
    anyLocation: {
      type: Boolean,
      required: true,
      default: false,
    },
    preferredDates: {
      type: [String],
      default: [],
      validate: {
        validator(v: string[]) {
          return v.every((d) => ISO_DATE_RE.test(d));
        },
        message: "preferredDates must use YYYY-MM-DD",
      },
    },
    preferredClockTimes: {
      type: [String],
      default: [],
      validate: {
        validator(v: string[]) {
          return v.every((t) => CLOCK_TIME_RE.test(t));
        },
        message: "preferredClockTimes must use HH:mm (24h)",
      },
    },
    /** @deprecated CSV legacy — use preferredDates in UI */
    preferredDays: {
      type: [String],
      enum: PREFERRED_WEEKDAYS,
      default: [],
    },
    /** @deprecated CSV legacy — use preferredClockTimes in UI */
    preferredTimes: {
      type: [String],
      enum: PREFERRED_TIME_SLOTS,
      default: [],
    },
    flexibleTimes: {
      type: Boolean,
      required: true,
      default: false,
    },
    appointmentType: {
      type: String,
      required: true,
      trim: true,
      maxlength: 64,
    },
    priority: {
      type: Number,
      required: true,
      min: 1,
      max: 10,
      default: 5,
    },
    status: {
      type: String,
      enum: WAITING_LIST_STATUSES,
      required: true,
      default: "waiting",
    },
    enqueuedAt: {
      type: Date,
      required: true,
      default: () => new Date(),
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
    externalId: {
      type: String,
      trim: true,
      maxlength: 128,
    },
  },
  { timestamps: true, collection: "waiting_list_entries" },
);

applyClinicScopePlugin(waitingListEntrySchema);

waitingListEntrySchema.index({
  clinicId: 1,
  status: 1,
  priority: -1,
  enqueuedAt: 1,
});
waitingListEntrySchema.index({ clinicId: 1, patientId: 1, status: 1 });
waitingListEntrySchema.index({ clinicId: 1, patientRef: 1, appointmentType: 1 });
waitingListEntrySchema.index(
  { clinicId: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      externalId: { $type: "string" },
    },
  },
);

export type WaitingListEntryDocument = InferSchemaType<
  typeof waitingListEntrySchema
> &
  ClinicScoped;

const WAITING_LIST_MODEL = "WaitingListEntry";

/** Hot reload: re-register schema so new paths (e.g. preferredDates) persist. */
if (models[WAITING_LIST_MODEL]) {
  delete models[WAITING_LIST_MODEL];
}

export const WaitingListEntry = model(
  WAITING_LIST_MODEL,
  waitingListEntrySchema,
  "waiting_list_entries",
);