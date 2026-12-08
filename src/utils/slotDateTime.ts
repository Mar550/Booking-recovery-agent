export function parseAppointmentDate(raw: string): {
  date?: Date;
  error?: string;
} {
  const value = raw.trim();
  if (!value) {
    return { error: "Date is required." };
  }

  const iso = /^\d{4}-\d{2}-\d{2}$/;
  const uk = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;

  if (iso.test(value)) {
    const date = new Date(`${value}T00:00:00.000Z`);
    if (Number.isNaN(date.getTime())) {
      return { error: "Invalid date." };
    }
    return { date };
  }

  const ukMatch = value.match(uk);
  if (ukMatch) {
    const [, d, m, y] = ukMatch;
    const date = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)));
    if (Number.isNaN(date.getTime())) {
      return { error: "Invalid date." };
    }
    return { date };
  }

  return { error: "Use YYYY-MM-DD or DD/MM/YYYY." };
}

export function parseAppointmentTime(raw: string): {
  hours?: number;
  minutes?: number;
  error?: string;
} {
  const value = raw.trim().toLowerCase();
  if (!value) {
    return { error: "Time is required." };
  }

  const match24 = value.match(/^(\d{1,2}):(\d{2})$/);
  if (match24) {
    const hours = Number(match24[1]);
    const minutes = Number(match24[2]);
    if (hours > 23 || minutes > 59) {
      return { error: "Invalid 24-hour time." };
    }
    return { hours, minutes };
  }

  const match12 = value.match(/^(\d{1,2}):(\d{2})\s*(am|pm)$/);
  if (match12) {
    let hours = Number(match12[1]);
    const minutes = Number(match12[2]);
    const meridiem = match12[3];
    if (hours > 12 || minutes > 59) {
      return { error: "Invalid 12-hour time." };
    }
    if (meridiem === "pm" && hours < 12) hours += 12;
    if (meridiem === "am" && hours === 12) hours = 0;
    return { hours, minutes };
  }

  return { error: "Use HH:mm or HH:mm am/pm." };
}

export function combineSlotStart(
  date: Date,
  hours: number,
  minutes: number,
): Date {
  const slot = new Date(date);
  slot.setUTCHours(hours, minutes, 0, 0);
  return slot;
}

export function formatSlotDate(slotStart: Date): string {
  return slotStart.toISOString().slice(0, 10);
}

export function formatSlotTime(slotStart: Date): string {
  return slotStart.toISOString().slice(11, 16);
}