"use server";

import { revalidatePath } from "next/cache";
import {
  CANCELLED_SLOT_STATUSES,
  type CancelledSlotStatus,
} from "@/models/constants";
import { requireSession, requireStaffMutation } from "@/lib/auth/access";
import { assertCancelledSlotsCsv } from "@/utils/csvImportGuards";
import {
  defaultCancelledColumnMapping,
  importCancelledSlotsCsv,
  previewCancelledCsvHeaders,
} from "@/services/cancelledSlotImportService";
import { isAppointmentTypeAllowed } from "@/services/appointmentTypeService";
import { isLocationAllowed } from "@/services/locationService";
import {
  createCancelledSlot,
  deleteCancelledSlot,
  updateCancelledSlot,
  type UpsertCancelledSlotInput,
} from "@/services/cancelledSlotService";
import type { AuthActionState } from "@/types/auth";
import type { CancelledSlotColumnMapping } from "@/types/cancelled-slots";

const MAX_CSV_BYTES = 2 * 1024 * 1024;

async function readCsvFile(file: File): Promise<string> {
  if (file.size > MAX_CSV_BYTES) {
    throw new Error("CSV file must be 2 MB or smaller.");
  }
  return file.text();
}

export type CancelledCsvPreviewState = AuthActionState & {
  headers?: string[];
  suggestedMapping?: CancelledSlotColumnMapping;
  fileName?: string;
};

export type CancelledImportResultState = AuthActionState & {
  summary?: {
    created: number;
    skipped: number;
    failed: number;
    duplicates: number;
    errors: { row: number; message: string }[];
  };
};

function readCsvFromForm(formData: FormData): Promise<string> {
  const inline = String(formData.get("csvText") ?? "").trim();
  if (inline) return Promise.resolve(inline);
  const file = formData.get("file");
  if (file instanceof File && file.size > 0) return readCsvFile(file);
  return Promise.reject(new Error("Choose a CSV file to upload."));
}

export async function previewCancelledCsvAction(
  _prev: CancelledCsvPreviewState | undefined,
  formData: FormData,
): Promise<CancelledCsvPreviewState> {
  await requireSession();

  try {
    const text = await readCsvFromForm(formData);
    const file = formData.get("file");
    const fileName =
      file instanceof File && file.name
        ? file.name
        : String(formData.get("fileName") ?? "import.csv");
    const headers = previewCancelledCsvHeaders(text);
    if (headers.length === 0) {
      return { message: "The CSV has no header row." };
    }
    const guard = assertCancelledSlotsCsv(headers);
    if (guard) {
      return { message: guard };
    }
    return {
      headers,
      suggestedMapping: defaultCancelledColumnMapping(headers),
      fileName,
    };
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "Could not read CSV.",
    };
  }
}

export async function importCancelledCsvAction(
  _prev: CancelledImportResultState | undefined,
  formData: FormData,
): Promise<CancelledImportResultState> {
  const session = await requireStaffMutation();
  const mappingJson = String(formData.get("mapping") ?? "");

  if (!mappingJson) {
    return { message: "Column mapping is required." };
  }

  try {
    const text = await readCsvFromForm(formData);
    const file = formData.get("file");
    const fileName =
      file instanceof File && file.name
        ? file.name
        : String(formData.get("fileName") ?? "import.csv");

    const mapping = JSON.parse(mappingJson) as CancelledSlotColumnMapping;
    for (const field of [
      "bookingId",
      "location",
      "date",
      "time",
      "appointmentType",
    ] as const) {
      if (!mapping[field]?.trim()) {
        return {
          message: `Map the required field "${field}" to a CSV column before importing.`,
        };
      }
    }

    const summary = await importCancelledSlotsCsv(
      session,
      fileName,
      text,
      mappingJson,
    );
    revalidatePath("/cancellations");
    return { summary };
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "Import failed.",
    };
  }
}

async function parseSlotForm(
  clinicId: string,
  formData: FormData,
): Promise<UpsertCancelledSlotInput | AuthActionState> {
  const bookingId = String(formData.get("bookingId") ?? "").trim();
  const location = String(formData.get("location") ?? "").trim();
  const date = String(formData.get("date") ?? "").trim();
  const time = String(formData.get("time") ?? "").trim();
  const appointmentType = String(formData.get("appointmentType") ?? "").trim();
  const status = String(formData.get("status") ?? "cancelled") as CancelledSlotStatus;
  const durationMinutes = Number(formData.get("durationMinutes") ?? 30);
  const notes = String(formData.get("notes") ?? "");

  const errors: Record<string, string[]> = {};
  if (!bookingId) errors.bookingId = ["Booking ID is required."];
  if (!location) {
    errors.location = ["Location is required."];
  } else if (!(await isLocationAllowed(clinicId, location))) {
    errors.location = ["Select a valid location from the list."];
  }
  if (!date) errors.date = ["Date is required."];
  if (!time) errors.time = ["Time is required."];
  if (!appointmentType) {
    errors.appointmentType = ["Appointment type is required."];
  } else if (!(await isAppointmentTypeAllowed(clinicId, appointmentType))) {
    errors.appointmentType = ["Select a valid appointment type from the list."];
  }
  if (!CANCELLED_SLOT_STATUSES.includes(status)) {
    errors.status = ["Invalid status."];
  }
  if (!Number.isFinite(durationMinutes) || durationMinutes < 5 || durationMinutes > 480) {
    errors.durationMinutes = ["Duration must be between 5 and 480."];
  }

  if (Object.keys(errors).length > 0) return { errors };

  return {
    bookingId,
    location,
    date,
    time,
    durationMinutes,
    appointmentType,
    status,
    notes: notes || undefined,
  };
}

function isSlotInput(
  value: UpsertCancelledSlotInput | AuthActionState,
): value is UpsertCancelledSlotInput {
  return "bookingId" in value && !("errors" in value);
}

export async function createCancelledSlotAction(
  _prev: AuthActionState | undefined,
  formData: FormData,
): Promise<AuthActionState | undefined> {
  const session = await requireStaffMutation();
  const parsed = await parseSlotForm(session.clinicId, formData);
  if (!isSlotInput(parsed)) return parsed;

  try {
    await createCancelledSlot(session, parsed);
    revalidatePath("/cancellations");
    return { message: "Cancelled slot created." };
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "Create failed.",
    };
  }
}

export async function updateCancelledSlotAction(
  _prev: AuthActionState | undefined,
  formData: FormData,
): Promise<AuthActionState | undefined> {
  const session = await requireStaffMutation();
  const slotId = String(formData.get("slotId") ?? "");
  if (!slotId) return { message: "Slot id is required." };

  const parsed = await parseSlotForm(session.clinicId, formData);
  if (!isSlotInput(parsed)) return parsed;

  try {
    await updateCancelledSlot(session, slotId, parsed);
    revalidatePath("/cancellations");
    return { message: "Cancelled slot updated." };
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "Update failed.",
    };
  }
}

export async function deleteCancelledSlotAction(formData: FormData): Promise<void> {
  const session = await requireStaffMutation();
  const slotId = String(formData.get("slotId") ?? "");
  if (!slotId) return;
  await deleteCancelledSlot(session, slotId);
  revalidatePath("/cancellations");
  revalidatePath("/matches");
}