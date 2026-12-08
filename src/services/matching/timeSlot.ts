import type { PreferredTimeSlot, PreferredWeekday } from "@/models/constants";

/** UTC hour boundaries for morning / afternoon / evening. */
const MORNING_END = 12;
const AFTERNOON_END = 17;

export function preferredWeekdayFromDate(date: Date): PreferredWeekday {
  const index = date.getUTCDay();
  const map: PreferredWeekday[] = [
    "sun",
    "mon",
    "tue",
    "wed",
    "thu",
    "fri",
    "sat",
  ];
  return map[index];
}

export function timeSlotFromDate(date: Date): PreferredTimeSlot {
  const hour = date.getUTCHours();
  if (hour < MORNING_END) return "morning";
  if (hour < AFTERNOON_END) return "afternoon";
  return "evening";
}

export function parseSlotStart(iso: string): Date | null {
  if (!iso.trim()) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date;
}