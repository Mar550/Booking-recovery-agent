import { Schema, type InferSchemaType, model, models } from "mongoose";
import { USER_ROLES, USER_STATUSES } from "./constants";
import {
  applyClinicScopePlugin,
  type ClinicScoped,
} from "./plugins/clinicScope";
import { requiredClinicIdRef } from "./schemas/objectId";

const userSchema = new Schema(
  {
    clinicId: requiredClinicIdRef(),
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 320,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    displayName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    role: {
      type: String,
      enum: USER_ROLES,
      required: true,
      default: "staff",
    },
    status: {
      type: String,
      enum: USER_STATUSES,
      required: true,
      default: "invited",
    },
    lastLoginAt: { type: Date },
  },
  { timestamps: true, collection: "users" },
);

applyClinicScopePlugin(userSchema);

userSchema.index({ clinicId: 1, email: 1 }, { unique: true });
userSchema.index({ clinicId: 1, role: 1, status: 1 });

export type UserDocument = InferSchemaType<typeof userSchema> & ClinicScoped;
export const User = models.User ?? model("User", userSchema, "users");