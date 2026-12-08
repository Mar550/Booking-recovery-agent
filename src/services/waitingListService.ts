import "server-only";

import { Types } from "mongoose";
import connectDB from "@/lib/mongodb";
import { withClinicFilter } from "@/lib/db/clinicQuery";
import {
  ACTIVE_WAITING_LIST_STATUSES,
  type PreferredTimeSlot,
  type PreferredWeekday,
  type WaitingListStatus,
} from "@/models/constants";
import { WaitingListEntry } from "@/models/WaitingListEntry";
import { ensurePatientByRef } from "@/services/patientService";
import type { SessionUser } from "@/types/auth";
import type { WaitingListEntryView } from "@/types/waiting-list";

function toView(doc: {
  _id: Types.ObjectId;
  patientRef: string;
  preferredLocation: string;
  alternativeLocations?: string[];
  anyLocation: boolean;
  preferredDates?: string[];
  preferredClockTimes?: string[];
  preferredDays?: PreferredWeekday[];
  preferredTimes?: PreferredTimeSlot[];
  flexibleTimes: boolean;
  appointmentType: string;
  status: WaitingListStatus;
  enqueuedAt: Date;
  notes?: string;
}): WaitingListEntryView {
  return {
    id: doc._id.toString(),
    patientRef: doc.patientRef,
    preferredLocation: doc.preferredLocation,
    alternativeLocations: doc.alternativeLocations ?? [],
    anyLocation: doc.anyLocation ?? false,
    preferredDates: doc.preferredDates ?? [],
    preferredClockTimes: doc.preferredClockTimes ?? [],
    preferredDays: (doc.preferredDays ?? []) as PreferredWeekday[],
    preferredTimes: (doc.preferredTimes ?? []) as PreferredTimeSlot[],
    flexibleTimes: doc.flexibleTimes,
    appointmentType: doc.appointmentType,
    status: doc.status,
    enqueuedAt: doc.enqueuedAt.toISOString(),
    notes: doc.notes,
  };
}

export async function listWaitingEntries(
  session: SessionUser,
  statusFilter?: WaitingListStatus,
): Promise<WaitingListEntryView[]> {
  await connectDB();
  const filter: Record<string, unknown> = {};
  if (statusFilter) filter.status = statusFilter;

  const docs = await WaitingListEntry.find(
    withClinicFilter(session.clinicId, filter),
  )
    .sort({ status: 1, priority: -1, enqueuedAt: 1 })
    .limit(500)
    .lean();

  return docs.map((doc) =>
    toView(doc as Parameters<typeof toView>[0]),
  );
}

export type UpsertWaitingEntryInput = {
  patientRef: string;
  preferredLocation: string;
  alternativeLocations: string[];
  anyLocation: boolean;
  preferredDates: string[];
  preferredClockTimes: string[];
  preferredDays: PreferredWeekday[];
  preferredTimes: PreferredTimeSlot[];
  flexibleTimes: boolean;
  appointmentType: string;
  status: WaitingListStatus;
  notes?: string;
};

export async function findActiveDuplicate(
  clinicId: string,
  patientRef: string,
  appointmentType: string,
  excludeId?: string,
) {
  await connectDB();
  const filter: Record<string, unknown> = {
    clinicId,
    patientRef,
    appointmentType,
    status: { $in: ACTIVE_WAITING_LIST_STATUSES },
  };
  if (excludeId) filter._id = { $ne: new Types.ObjectId(excludeId) };
  return WaitingListEntry.findOne(filter).lean();
}

export async function createWaitingEntry(
  session: SessionUser,
  input: UpsertWaitingEntryInput,
) {
  await connectDB();

  const duplicate = await findActiveDuplicate(
    session.clinicId,
    input.patientRef,
    input.appointmentType,
  );
  if (duplicate) {
    throw new Error("Duplicate active waiting-list entry for this patient and appointment type.");
  }

  const patient = await ensurePatientByRef(session.clinicId, input.patientRef);

  const entry = await WaitingListEntry.create({
    clinicId: session.clinicId,
    patientId: patient._id,
    patientRef: input.patientRef.trim(),
    preferredLocation: input.preferredLocation.trim(),
    alternativeLocations: input.alternativeLocations,
    anyLocation: input.anyLocation,
    preferredDates: input.preferredDates,
    preferredClockTimes: input.preferredClockTimes,
    preferredDays: input.preferredDays,
    preferredTimes: input.preferredTimes,
    flexibleTimes: input.flexibleTimes,
    appointmentType: input.appointmentType.trim(),
    status: input.status,
    notes: input.notes?.trim(),
  });

  return toView(entry);
}

export async function updateWaitingEntry(
  session: SessionUser,
  entryId: string,
  input: UpsertWaitingEntryInput,
) {
  await connectDB();
  const entry = await WaitingListEntry.findOne({
    _id: entryId,
    clinicId: session.clinicId,
  });
  if (!entry) throw new Error("Waiting-list entry not found.");

  const duplicate = await findActiveDuplicate(
    session.clinicId,
    input.patientRef,
    input.appointmentType,
    entryId,
  );
  if (duplicate) {
    throw new Error("Duplicate active waiting-list entry for this patient and appointment type.");
  }

  const patient = await ensurePatientByRef(session.clinicId, input.patientRef);

  entry.patientId = patient._id;
  entry.patientRef = input.patientRef.trim();
  entry.preferredLocation = input.preferredLocation.trim();
  entry.alternativeLocations = input.alternativeLocations;
  entry.anyLocation = input.anyLocation;
  entry.preferredDates = input.preferredDates;
  entry.preferredClockTimes = input.preferredClockTimes;
  entry.preferredDays = input.preferredDays;
  entry.preferredTimes = input.preferredTimes;
  entry.flexibleTimes = input.flexibleTimes;
  entry.appointmentType = input.appointmentType.trim();
  entry.status = input.status;
  entry.notes = input.notes?.trim();

  await entry.save();
  return toView(entry);
}

export async function deleteWaitingEntry(
  session: SessionUser,
  entryId: string,
): Promise<void> {
  await connectDB();
  const result = await WaitingListEntry.deleteOne({
    _id: entryId,
    clinicId: session.clinicId,
  });
  if (result.deletedCount === 0) {
    throw new Error("Waiting-list entry not found.");
  }
}