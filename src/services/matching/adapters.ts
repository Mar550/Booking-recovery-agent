import type { CancelledSlotDocument } from "@/models/CancelledSlot";
import type { WaitingListEntryDocument } from "@/models/WaitingListEntry";
import type {
  CancelledSlotMatchInput,
  WaitingListMatchCandidate,
} from "@/services/matching/types";

export function toCancelledSlotMatchInput(
  doc: Pick<
    CancelledSlotDocument,
  | "bookingId"
    | "location"
    | "slotStart"
    | "appointmentType"
  > & { _id: { toString(): string } },
): CancelledSlotMatchInput {
  return {
    id: doc._id.toString(),
    bookingId: doc.bookingId,
    location: doc.location,
    slotStartIso: doc.slotStart.toISOString(),
    appointmentType: doc.appointmentType,
  };
}

export function toWaitingListMatchCandidate(
  doc: Pick<
    WaitingListEntryDocument,
  | "patientRef"
    | "appointmentType"
    | "preferredLocation"
    | "alternativeLocations"
    | "anyLocation"
    | "preferredDates"
    | "preferredClockTimes"
    | "preferredDays"
    | "preferredTimes"
    | "flexibleTimes"
    | "priority"
  > & { _id: { toString(): string } },
): WaitingListMatchCandidate {
  return {
    id: doc._id.toString(),
    patientRef: doc.patientRef,
    appointmentType: doc.appointmentType,
    preferredLocation: doc.preferredLocation,
    alternativeLocations: doc.alternativeLocations ?? [],
    anyLocation: doc.anyLocation ?? false,
    preferredDates: doc.preferredDates ?? [],
    preferredClockTimes: doc.preferredClockTimes ?? [],
    preferredDays: (doc.preferredDays ?? []) as WaitingListMatchCandidate["preferredDays"],
    preferredTimes: (doc.preferredTimes ?? []) as WaitingListMatchCandidate["preferredTimes"],
    flexibleTimes: doc.flexibleTimes,
    priority: doc.priority,
  };
}