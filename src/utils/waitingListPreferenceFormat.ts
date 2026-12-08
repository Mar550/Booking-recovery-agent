import {
  PREFERRED_TIME_SLOTS,
  PREFERRED_WEEKDAYS,
  type PreferredTimeSlot,
  type PreferredWeekday,
} from "@/models/constants";

export const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
export const CLOCK_TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export function formatUtcDateYmd(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatUtcTimeHm(date: Date): string {
  const h = String(date.getUTCHours()).padStart(2, "0");
  const m = String(date.getUTCMinutes()).padStart(2, "0");
  return `${h}:${m}`;
}

export function clockTimesShareHour(a: string, b: string): boolean {
  return a.slice(0, 2) === b.slice(0, 2);
}

export function isIsoDate(value: string): boolean {
  if (!ISO_DATE_RE.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime());
}

export function isClockTime(value: string): boolean {
  return CLOCK_TIME_RE.test(value);
}

/** Browsers may submit `type="time"` as HH:mm or HH:mm:ss. */
export function normalizeClockTimeInput(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const match = /^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/.exec(trimmed);
  if (!match) return null;
  return `${match[1]}:${match[2]}`;
}

const DATE_LIKE = /^\d{4}-\d{2}-\d{2}$|^\d{1,2}\/\d{1,2}\/\d{4}$/;

export function parsePreferredDatesFromCsv(raw: string): {
  preferredDates: string[];
  preferredDays: PreferredWeekday[];
  error?: string;
} {
  if (!raw.trim()) {
    return { preferredDates: [], preferredDays: [] };
  }

  const preferredDates: string[] = [];
  const preferredDays: PreferredWeekday[] = [];

  for (const part of raw.split(/[,;|]/)) {
    const token = part.trim();
    if (!token) continue;

    if (ISO_DATE_RE.test(token)) {
      if (!isIsoDate(token)) {
        return {
          preferredDates: [],
          preferredDays: [],
          error: `Invalid date "${token}". Use YYYY-MM-DD.`,
        };
      }
      if (!preferredDates.includes(token)) preferredDates.push(token);
      continue;
    }

    if (DATE_LIKE.test(token) && !ISO_DATE_RE.test(token)) {
      return {
        preferredDates: [],
        preferredDays: [],
        error: `Invalid date "${token}". Use YYYY-MM-DD.`,
      };
    }

    const day = token.toLowerCase().slice(0, 3) as PreferredWeekday;
    if (!PREFERRED_WEEKDAYS.includes(day)) {
      return {
        preferredDates: [],
        preferredDays: [],
        error: `Invalid day "${token}". Use YYYY-MM-DD or mon–sun.`,
      };
    }
    if (!preferredDays.includes(day)) preferredDays.push(day);
  }

  return { preferredDates, preferredDays };
}

export function parsePreferredClockTimesFromCsv(raw: string): {
  preferredClockTimes: string[];
  preferredTimes: PreferredTimeSlot[];
  error?: string;
} {
  if (!raw.trim()) {
    return { preferredClockTimes: [], preferredTimes: [] };
  }

  const preferredClockTimes: string[] = [];
  const preferredTimes: PreferredTimeSlot[] = [];

  for (const part of raw.split(/[,;|]/)) {
    const token = part.trim();
    if (!token) continue;

    if (isClockTime(token)) {
      if (!preferredClockTimes.includes(token)) preferredClockTimes.push(token);
      continue;
    }

    const lower = token.toLowerCase() as PreferredTimeSlot;
    if (PREFERRED_TIME_SLOTS.includes(lower)) {
      if (!preferredTimes.includes(lower)) preferredTimes.push(lower);
      continue;
    }

    return {
      preferredClockTimes: [],
      preferredTimes: [],
      error: `Invalid time "${token}". Use HH:mm (24h) or morning/afternoon/evening.`,
    };
  }

  return { preferredClockTimes, preferredTimes };
}

export function parseFormPreferredDates(values: string[]): {
  dates: string[];
  error?: string;
} {
  const dates: string[] = [];
  for (const value of values) {
    const trimmed = value.trim();
    if (!trimmed) continue;
    if (!isIsoDate(trimmed)) {
      return { dates: [], error: `Invalid date "${trimmed}". Use the date picker (YYYY-MM-DD).` };
    }
    if (!dates.includes(trimmed)) dates.push(trimmed);
  }
  return { dates };
}

export function parseFormPreferredClockTimes(values: string[]): {
  times: string[];
  error?: string;
} {
  const times: string[] = [];
  for (const value of values) {
    const trimmed = value.trim();
    if (!trimmed) continue;
    const normalized = normalizeClockTimeInput(trimmed);
    if (!normalized) {
      return { times: [], error: `Invalid time "${trimmed}". Use HH:mm (24-hour).` };
    }
    if (!times.includes(normalized)) times.push(normalized);
  }
  return { times };
}