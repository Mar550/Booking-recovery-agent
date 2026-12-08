export function normalizeToken(value: string): string {
  return value.trim().toLowerCase();
}

export function normalizeAppointmentType(value: string): string {
  return normalizeToken(value);
}

export function normalizeLocation(value: string): string {
  return normalizeToken(value).replace(/\s+/g, " ");
}

export function locationsMatch(a: string, b: string): boolean {
  return normalizeLocation(a) === normalizeLocation(b);
}