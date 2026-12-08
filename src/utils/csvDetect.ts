import { normalizeHeader } from "@/utils/csvColumnMapping";

export function isCancelledSlotsCsv(headers: string[]): boolean {
  const names = new Set(headers.map((h) => normalizeHeader(h)));
  return names.has("bookingid") && names.has("date") && !names.has("patientref");
}

export function isWaitingListCsv(headers: string[]): boolean {
  const names = new Set(headers.map((h) => normalizeHeader(h)));
  return names.has("patientref") || names.has("preferredlocation");
}