export const CLINIC_STATUSES = ["active", "suspended", "archived"] as const;
export type ClinicStatus = (typeof CLINIC_STATUSES)[number];

export const USER_ROLES = ["admin", "staff", "clinician"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const USER_STATUSES = ["active", "invited", "disabled"] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

export const PATIENT_STATUSES = ["active", "inactive", "merged"] as const;
export type PatientStatus = (typeof PATIENT_STATUSES)[number];

export const WAITING_LIST_STATUSES = [
  "waiting",
  "contacted",
  "matched",
  "booked",
  "scheduled",
  "cancelled",
  "expired",
] as const;
export type WaitingListStatus = (typeof WAITING_LIST_STATUSES)[number];

/** Queue states that block duplicate active waiting-list rows per patient/type. */
export const ACTIVE_WAITING_LIST_STATUSES = [
  "waiting",
  "contacted",
  "matched",
  "booked",
  "scheduled",
] as const satisfies readonly WaitingListStatus[];

export const PREFERRED_TIME_SLOTS = [
  "morning",
  "afternoon",
  "evening",
] as const;
export type PreferredTimeSlot = (typeof PREFERRED_TIME_SLOTS)[number];

export const PREFERRED_WEEKDAYS = [
  "mon",
  "tue",
  "wed",
  "thu",
  "fri",
  "sat",
  "sun",
] as const;
export type PreferredWeekday = (typeof PREFERRED_WEEKDAYS)[number];

export const APPOINTMENT_STATUSES = [
  "tentative",
  "scheduled",
  "confirmed",
  "checked_in",
  "completed",
  "cancelled",
  "no_show",
] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

/** Bookings in these states consume capacity and block duplicates. */
export const ACTIVE_APPOINTMENT_STATUSES = [
  "tentative",
  "scheduled",
  "confirmed",
  "checked_in",
] as const satisfies readonly AppointmentStatus[];

export const APPOINTMENT_SOURCES = [
  "match",
  "manual",
  "import",
  "recovery",
] as const;
export type AppointmentSource = (typeof APPOINTMENT_SOURCES)[number];

export const MATCH_STATUSES = [
  "proposed",
  "accepted",
  "rejected",
  "expired",
  "booked",
] as const;
export type MatchStatus = (typeof MATCH_STATUSES)[number];

export const IMPORT_STATUSES = [
  "pending",
  "processing",
  "completed",
  "failed",
  "partial",
] as const;
export type ImportStatus = (typeof IMPORT_STATUSES)[number];

export const IMPORT_TYPES = [
  "patients",
  "appointments",
  "waiting_list",
  "cancelled_appointments",
] as const;
export type ImportType = (typeof IMPORT_TYPES)[number];

export const CANCELLED_SLOT_STATUSES = [
  "cancelled",
  "offered",
  "recovered",
  "expired",
  "removed",
] as const;
export type CancelledSlotStatus = (typeof CANCELLED_SLOT_STATUSES)[number];

/** Statuses where the slot is still treated as open inventory (dedupe applies). */
export const OPEN_CANCELLED_SLOT_STATUSES = [
  "cancelled",
  "offered",
] as const satisfies readonly CancelledSlotStatus[];