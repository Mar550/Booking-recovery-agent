import type {
  PreferredTimeSlot,
  PreferredWeekday,
  WaitingListStatus,
} from "@/models/constants";

export const WAITING_LIST_CSV_FIELDS = [
  "patientRef",
  "preferredLocation",
  "alternativeLocations",
  "preferredDays",
  "preferredTimes",
  "flexibleTimes",
  "appointmentType",
  "status",
] as const;

export type WaitingListCsvField = (typeof WAITING_LIST_CSV_FIELDS)[number];

export const WAITING_LIST_CSV_ALIASES: Partial<
  Record<WaitingListCsvField, string[]>
> = {
  patientRef: ["patient_ref", "patient_reference", "patient_id"],
  preferredLocation: ["preferred_location", "clinic_location", "site"],
  alternativeLocations: ["alternative_locations", "alt_locations"],
  preferredDays: ["preferred_days", "available_days", "days"],
  preferredTimes: ["preferred_times", "available_times", "times"],
  flexibleTimes: ["flexible_times", "flexible"],
  appointmentType: ["appointment_type", "appt_type", "service_type"],
};

/** Headers that must not map to day/time preference fields. */
export const WAITING_LIST_BLOCKED_DAY_COLUMNS = new Set([
  "date",
  "appointment_date",
  "appt_date",
  "slot_date",
  "time",
  "appointment_time",
  "bookingid",
  "booking_id",
]);

export type CsvColumnMapping = Partial<Record<WaitingListCsvField, string>>;

export type WaitingListEntryView = {
  id: string;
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
  enqueuedAt: string;
  notes?: string;
};

export type WaitingListImportSummary = {
  importId: string;
  created: number;
  skipped: number;
  failed: number;
  duplicates: number;
  errors: { row: number; message: string }[];
};