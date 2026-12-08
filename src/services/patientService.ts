import "server-only";

import crypto from "node:crypto";
import { Types } from "mongoose";
import connectDB from "@/lib/mongodb";
import { Patient } from "@/models/Patient";

function contactFingerprint(
  clinicId: Types.ObjectId | string,
  patientRef: string,
): string {
  return crypto
    .createHash("sha256")
    .update(`${clinicId.toString()}:${patientRef.toLowerCase()}`)
    .digest("hex");
}

export async function ensurePatientByRef(
  clinicId: Types.ObjectId | string,
  patientRef: string,
) {
  await connectDB();
  const normalizedRef = patientRef.trim();
  if (!normalizedRef) {
    throw new Error("patientRef is required.");
  }

  const existing = await Patient.findOne({
    clinicId,
    patientRef: normalizedRef,
    status: "active",
  });
  if (existing) return existing;

  return Patient.create({
    clinicId,
    patientRef: normalizedRef,
    contactFingerprint: contactFingerprint(clinicId, normalizedRef),
    status: "active",
  });
}

export async function patientRefExists(
  clinicId: Types.ObjectId | string,
  patientRef: string,
): Promise<boolean> {
  await connectDB();
  const count = await Patient.countDocuments({
    clinicId,
    patientRef: patientRef.trim(),
    status: "active",
  });
  return count > 0;
}