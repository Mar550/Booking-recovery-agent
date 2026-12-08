import { WAITING_LIST_STATUSES, type WaitingListStatus } from "@/models/constants";
import type { PreferredTimeSlot, PreferredWeekday } from "@/models/constants";
import {
  parsePreferredClockTimesFromCsv,
  parsePreferredDatesFromCsv,
} from "@/utils/waitingListPreferenceFormat";

const LIST_SPLIT = /[|;]/;

export function parseListField(raw: string): string[] {
  return raw
    .split(LIST_SPLIT)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function parsePreferredDays(raw: string): {
  days: PreferredWeekday[];
  preferredDates: string[];
  error?: string;
} {
  const parsed = parsePreferredDatesFromCsv(raw);
  if (parsed.error) {
    return { days: [], preferredDates: [], error: parsed.error };
  }
  return {
    days: parsed.preferredDays,
    preferredDates: parsed.preferredDates,
  };
}

export function parsePreferredTimes(raw: string): {
  times: PreferredTimeSlot[];
  preferredClockTimes: string[];
  error?: string;
} {
  const parsed = parsePreferredClockTimesFromCsv(raw);
  if (parsed.error) {
    return { times: [], preferredClockTimes: [], error: parsed.error };
  }
  return {
    times: parsed.preferredTimes,
    preferredClockTimes: parsed.preferredClockTimes,
  };
}

export function parseFlexibleTimes(raw: string): boolean {
  const v = raw.trim().toLowerCase();
  return v === "true" || v === "yes" || v === "y" || v === "1";
}

export function parseWaitingStatus(raw: string): {
  status: WaitingListStatus;
  error?: string;
} {
  const value = (raw.trim() || "waiting").toLowerCase() as WaitingListStatus;
  if (!WAITING_LIST_STATUSES.includes(value)) {
    return {
      status: "waiting",
      error: `Invalid status "${raw}".`,
    };
  }
  return { status: value };
}