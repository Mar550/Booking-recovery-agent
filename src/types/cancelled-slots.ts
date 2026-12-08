import type { CancelledSlotStatus } from "@/models/constants";

/** Must match CSV header row and import mapping keys (Step 5 spec). */
export const CANCELLED_SLOT_CSV_FIELDS = [
  "bookingId",
  "location",
  "date",
  "time",
  "appointmentType",
  "status",
  "durationMinutes",
  "notes",
] as const;

export const CANCELLED_SLOT_CSV_ALIASES: Partial<
  Record<CancelledSlotCsvField, string[]>
> = {
  bookingId: [
    "booking_id",
    "booking_ref",
    "booking_reference",
    "original_booking_reference",
  ],
  location: ["clinic_location", "clinic", "site"],
  date: ["appointment_date", "appt_date", "slot_date"],
  time: ["appointment_time", "appt_time", "slot_time"],
  appointmentType: [
    "appointment_type",
    "appt_type",
    "service_type",
    "service_code",
  ],
  status: ["cancellation_status", "slot_status"],
  durationMinutes: ["duration", "duration_mins", "length_minutes"],
  notes: ["note", "comments", "comment"],
};

export type CancelledSlotCsvField = (typeof CANCELLED_SLOT_CSV_FIELDS)[number];

export type CancelledSlotColumnMapping = Partial<
  Record<CancelledSlotCsvField, string>
>;

export type CancelledSlotView = {
  id: string;
  bookingId: string;
  location: string;
  date: string;
  time: string;
  slotStart: string;
  durationMinutes: number;
  appointmentType: string;
  status: CancelledSlotStatus;
  notes?: string;
};

export type CancelledSlotImportSummary = {
  importId: string;
  created: number;
  skipped: number;
  failed: number;
  duplicates: number;
  errors: { row: number; message: string }[];
};