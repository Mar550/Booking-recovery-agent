import {
  ACTIVE_WAITING_LIST_STATUSES,
  OPEN_CANCELLED_SLOT_STATUSES,
} from "@/models/constants";

export function isOpenCancelledSlotStatus(status: string): boolean {
  return OPEN_CANCELLED_SLOT_STATUSES.includes(
    status as (typeof OPEN_CANCELLED_SLOT_STATUSES)[number],
  );
}

export function isActiveWaitingListStatus(status: string): boolean {
  return ACTIVE_WAITING_LIST_STATUSES.includes(
    status as (typeof ACTIVE_WAITING_LIST_STATUSES)[number],
  );
}

/** Waiting-list rows that can receive a new recovery assignment. */
export const RECOVERABLE_WAITING_LIST_STATUSES = [
  "waiting",
  "contacted",
  "matched",
] as const;

export function isRecoverableWaitingListStatus(status: string): boolean {
  return RECOVERABLE_WAITING_LIST_STATUSES.includes(
    status as (typeof RECOVERABLE_WAITING_LIST_STATUSES)[number],
  );
}

/** Statuses that mean the patient already has another assignment in play. */
export const PATIENT_ASSIGNED_ELSEWHERE_STATUSES = [
  "matched",
  "booked",
  "scheduled",
] as const;