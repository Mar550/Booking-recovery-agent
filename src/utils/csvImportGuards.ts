import { normalizeHeader } from "@/utils/csvColumnMapping";
import { isCancelledSlotsCsv } from "@/utils/csvDetect";

export function validateRequiredMapping<T extends string>(
  mapping: Record<string, string | undefined>,
  required: readonly T[],
): string | null {
  for (const field of required) {
    if (!mapping[field]?.trim()) {
      return `Column mapping missing required field: ${field}`;
    }
  }
  return null;
}

export function assertWaitingListCsv(headers: string[]): string | null {
  if (isCancelledSlotsCsv(headers)) {
    return "This file looks like a cancellations CSV (bookingId, date, time). Import it under Cancellations, or use waiting-list-sample.csv for the waiting list.";
  }
  if (!headers.some((h) => normalizeHeader(h) === "patientref")) {
    return "Waiting list CSV needs a patientRef column. Map patientRef or use waiting-list-sample.csv.";
  }
  return null;
}

export function assertCancelledSlotsCsv(headers: string[]): string | null {
  const names = new Set(headers.map((h) => normalizeHeader(h)));
  if (names.has("patientref") && !names.has("bookingid")) {
    return "This file looks like a waiting-list CSV. Import it under Waiting list, or use cancelled-slots-sample.csv.";
  }
  if (!names.has("bookingid")) {
    return "Cancellations CSV needs a bookingId column.";
  }
  if (!names.has("date") || !names.has("time")) {
    return "Cancellations CSV needs date and time columns.";
  }
  return null;
}