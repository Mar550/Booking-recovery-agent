import "server-only";

import { Types } from "mongoose";
import connectDB from "@/lib/mongodb";
import { withClinicFilter } from "@/lib/db/clinicQuery";
import {
  CANCELLED_SLOT_STATUSES,
  OPEN_CANCELLED_SLOT_STATUSES,
  type CancelledSlotStatus,
} from "@/models/constants";
import { CancelledSlot } from "@/models/CancelledSlot";
import { getClinicForSession } from "@/services/clinicService";
import type { SessionUser } from "@/types/auth";
import type { CancelledSlotView } from "@/types/cancelled-slots";
import {
  combineSlotStart,
  formatSlotDate,
  formatSlotTime,
  parseAppointmentDate,
  parseAppointmentTime,
} from "@/utils/slotDateTime";

function toView(doc: {
  _id: Types.ObjectId;
  bookingId: string;
  location: string;
  slotStart: Date;
  durationMinutes: number;
  appointmentType: string;
  status: CancelledSlotStatus;
  notes?: string;
}): CancelledSlotView {
  return {
    id: doc._id.toString(),
    bookingId: doc.bookingId,
    location: doc.location,
    date: formatSlotDate(doc.slotStart),
    time: formatSlotTime(doc.slotStart),
    slotStart: doc.slotStart.toISOString(),
    durationMinutes: doc.durationMinutes,
    appointmentType: doc.appointmentType,
    status: doc.status,
    notes: doc.notes,
  };
}

export async function listCancelledSlots(
  session: SessionUser,
  statusFilter?: CancelledSlotStatus,
): Promise<CancelledSlotView[]> {
  await connectDB();
  const filter: Record<string, unknown> = {};
  if (statusFilter) filter.status = statusFilter;

  const docs = await CancelledSlot.find(withClinicFilter(session.clinicId, filter))
    .sort({ slotStart: 1, status: 1 })
    .limit(500)
    .lean();

  return docs.map((doc) =>
    toView(doc as Parameters<typeof toView>[0]),
  );
}

export type UpsertCancelledSlotInput = {
  bookingId: string;
  location: string;
  date: string;
  time: string;
  durationMinutes: number;
  appointmentType: string;
  status: CancelledSlotStatus;
  notes?: string;
};

async function defaultDuration(session: SessionUser, override?: number) {
  if (override && override >= 5) return override;
  const clinic = await getClinicForSession(session);
  return clinic?.settings?.defaultAppointmentMinutes ?? 30;
}

export function buildSlotTimes(
  input: Pick<UpsertCancelledSlotInput, "date" | "time" | "durationMinutes">,
): { slotStart: Date; slotEnd: Date; error?: string } {
  const dateParsed = parseAppointmentDate(input.date);
  if (dateParsed.error || !dateParsed.date) {
    return { slotStart: new Date(), slotEnd: new Date(), error: dateParsed.error };
  }
  const timeParsed = parseAppointmentTime(input.time);
  if (timeParsed.error || timeParsed.hours === undefined) {
    return { slotStart: new Date(), slotEnd: new Date(), error: timeParsed.error };
  }

  const slotStart = combineSlotStart(
    dateParsed.date,
    timeParsed.hours,
    timeParsed.minutes ?? 0,
  );
  const slotEnd = new Date(
    slotStart.getTime() + input.durationMinutes * 60 * 1000,
  );
  return { slotStart, slotEnd };
}

export async function findOpenBookingDuplicate(
  clinicId: string,
  bookingId: string,
  excludeId?: string,
) {
  await connectDB();
  const filter: Record<string, unknown> = {
    clinicId,
    bookingId: bookingId.trim(),
    status: { $in: OPEN_CANCELLED_SLOT_STATUSES },
  };
  if (excludeId) filter._id = { $ne: new Types.ObjectId(excludeId) };
  return CancelledSlot.findOne(filter).lean();
}

export async function createCancelledSlot(
  session: SessionUser,
  input: UpsertCancelledSlotInput,
) {
  await connectDB();

  const duplicate = await findOpenBookingDuplicate(
    session.clinicId,
    input.bookingId,
  );
  if (duplicate) {
    throw new Error("Duplicate open cancelled slot for this booking ID.");
  }

  const durationMinutes = await defaultDuration(session, input.durationMinutes);
  const { slotStart, slotEnd, error } = buildSlotTimes({
    ...input,
    durationMinutes,
  });
  if (error) throw new Error(error);

  if (!CANCELLED_SLOT_STATUSES.includes(input.status)) {
    throw new Error("Invalid status.");
  }

  const slot = await CancelledSlot.create({
    clinicId: session.clinicId,
    bookingId: input.bookingId.trim(),
    location: input.location.trim(),
    slotStart,
    slotEnd,
    durationMinutes,
    appointmentType: input.appointmentType.trim(),
    status: input.status,
    notes: input.notes?.trim(),
  });

  return toView(slot);
}

export async function updateCancelledSlot(
  session: SessionUser,
  slotId: string,
  input: UpsertCancelledSlotInput,
) {
  await connectDB();
  const slot = await CancelledSlot.findOne({
    _id: slotId,
    clinicId: session.clinicId,
  });
  if (!slot) throw new Error("Cancelled slot not found.");

  const duplicate = await findOpenBookingDuplicate(
    session.clinicId,
    input.bookingId,
    slotId,
  );
  if (duplicate) {
    throw new Error("Duplicate open cancelled slot for this booking ID.");
  }

  const durationMinutes = await defaultDuration(session, input.durationMinutes);
  const { slotStart, slotEnd, error } = buildSlotTimes({
    ...input,
    durationMinutes,
  });
  if (error) throw new Error(error);

  slot.bookingId = input.bookingId.trim();
  slot.location = input.location.trim();
  slot.slotStart = slotStart;
  slot.slotEnd = slotEnd;
  slot.durationMinutes = durationMinutes;
  slot.appointmentType = input.appointmentType.trim();
  slot.status = input.status;
  slot.notes = input.notes?.trim();

  await slot.save();
  return toView(slot);
}

export async function deleteCancelledSlot(
  session: SessionUser,
  slotId: string,
): Promise<void> {
  await connectDB();
  const result = await CancelledSlot.deleteOne({
    _id: slotId,
    clinicId: session.clinicId,
  });
  if (result.deletedCount === 0) {
    throw new Error("Cancelled slot not found.");
  }
}

export function parseCancelledStatus(raw: string): {
  status: CancelledSlotStatus;
  error?: string;
} {
  const value = (raw.trim() || "cancelled").toLowerCase() as CancelledSlotStatus;
  if (!CANCELLED_SLOT_STATUSES.includes(value)) {
    return { status: "cancelled", error: `Invalid status "${raw}".` };
  }
  return { status: value };
}