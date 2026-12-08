"use server";

import { revalidatePath } from "next/cache";
import {
  WAITING_LIST_STATUSES,
  type WaitingListStatus,
} from "@/models/constants";
import { requireSession, requireStaffMutation } from "@/lib/auth/access";
import {
  assertWaitingListCsv,
  defaultColumnMapping,
  importWaitingListCsv,
  previewCsvHeaders,
} from "@/services/waitingListImportService";
import { isAppointmentTypeAllowed } from "@/services/appointmentTypeService";
import { isLocationAllowed } from "@/services/locationService";
import {
  createWaitingEntry,
  deleteWaitingEntry,
  updateWaitingEntry,
  type UpsertWaitingEntryInput,
} from "@/services/waitingListService";
import type { AuthActionState } from "@/types/auth";
import type { CsvColumnMapping } from "@/types/waiting-list";
import { parseListField } from "@/utils/waitingListParse";
import {
  parseFormPreferredClockTimes,
  parseFormPreferredDates,
} from "@/utils/waitingListPreferenceFormat";

function isWaitingListInput(
  value: UpsertWaitingEntryInput | AuthActionState,
): value is UpsertWaitingEntryInput {
  return "appointmentType" in value && !("errors" in value);
}

const MAX_CSV_BYTES = 2 * 1024 * 1024;

async function readCsvFile(file: File): Promise<string> {
  if (file.size > MAX_CSV_BYTES) {
    throw new Error("CSV file must be 2 MB or smaller.");
  }
  return file.text();
}

export type CsvPreviewState = AuthActionState & {
  headers?: string[];
  suggestedMapping?: CsvColumnMapping;
  fileName?: string;
};

export type ImportResultState = AuthActionState & {
  summary?: {
    created: number;
    skipped: number;
    failed: number;
    duplicates: number;
    errors: { row: number; message: string }[];
  };
};

export async function previewWaitingListCsvAction(
  _prev: CsvPreviewState | undefined,
  formData: FormData,
): Promise<CsvPreviewState> {
  await requireSession();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { message: "Choose a CSV file to upload." };
  }

  try {
    const text = await readCsvFile(file);
    const headers = previewCsvHeaders(text);
    if (headers.length === 0) {
      return { message: "The CSV has no header row." };
    }
    const csvWarning = assertWaitingListCsv(headers);
    if (csvWarning) {
      return { message: csvWarning };
    }
    return {
      headers,
      suggestedMapping: defaultColumnMapping(headers),
      fileName: file.name,
    };
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "Could not read CSV.",
    };
  }
}

export async function importWaitingListCsvAction(
  _prev: ImportResultState | undefined,
  formData: FormData,
): Promise<ImportResultState> {
  const session = await requireStaffMutation();
  const file = formData.get("file");
  const mappingJson = String(formData.get("mapping") ?? "");

  if (!(file instanceof File) || file.size === 0) {
    return { message: "CSV file is required." };
  }
  if (!mappingJson) {
    return { message: "Column mapping is required." };
  }

  try {
    const text = await readCsvFile(file);
    const summary = await importWaitingListCsv(
      session,
      file.name,
      text,
      mappingJson,
    );
    revalidatePath("/waiting-list");
    return {
      summary: {
        created: summary.created,
        skipped: summary.skipped,
        failed: summary.failed,
        duplicates: summary.duplicates,
        errors: summary.errors,
      },
    };
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "Import failed.",
    };
  }
}

async function parseEntryForm(
  clinicId: string,
  formData: FormData,
): Promise<UpsertWaitingEntryInput | AuthActionState> {
  const patientRef = String(formData.get("patientRef") ?? "").trim();
  const preferredLocation = String(formData.get("preferredLocation") ?? "").trim();
  const appointmentType = String(formData.get("appointmentType") ?? "").trim();
  const status = String(formData.get("status") ?? "waiting") as WaitingListStatus;
  const flexibleTimes = formData.get("flexibleTimes") === "on";
  const anyLocation = formData.get("anyLocation") === "on";
  const notes = String(formData.get("notes") ?? "");

  const errors: Record<string, string[]> = {};
  if (!patientRef) errors.patientRef = ["Patient reference is required."];
  if (!preferredLocation) {
    errors.preferredLocation = ["Preferred location is required."];
  } else if (!(await isLocationAllowed(clinicId, preferredLocation))) {
    errors.preferredLocation = ["Select a valid location from the list."];
  }
  if (!appointmentType) {
    errors.appointmentType = ["Appointment type is required."];
  } else if (!(await isAppointmentTypeAllowed(clinicId, appointmentType))) {
    errors.appointmentType = ["Select a valid appointment type from the list."];
  }
  if (!WAITING_LIST_STATUSES.includes(status)) {
    errors.status = ["Invalid status."];
  }

  const alternativeLocations = anyLocation
    ? []
    : parseListField(String(formData.get("alternativeLocations") ?? ""));
  const scheduleRaw = String(formData.get("preferredSchedule") ?? "");
  let scheduleDates: string[] = [];
  let scheduleTimes: string[] = [];
  if (scheduleRaw) {
    try {
      const schedule = JSON.parse(scheduleRaw) as {
        dates?: string[];
        times?: string[];
      };
      scheduleDates = Array.isArray(schedule.dates) ? schedule.dates : [];
      scheduleTimes = Array.isArray(schedule.times) ? schedule.times : [];
    } catch {
      /* use form fields below */
    }
  }

  const dateValues =
    scheduleDates.length > 0
      ? scheduleDates
      : formData.getAll("preferredDates").map((v) => String(v));
  const datesParsed = parseFormPreferredDates(
    dateValues.length > 0
      ? dateValues
      : [String(formData.get("preferredDates") ?? "")],
  );
  if (datesParsed.error) {
    errors.preferredDates = [datesParsed.error];
  }

  const timeValues =
    scheduleTimes.length > 0
      ? scheduleTimes
      : formData.getAll("preferredClockTimes").map((v) => String(v));
  const timesParsed = parseFormPreferredClockTimes(
    timeValues.length > 0
      ? timeValues
      : [String(formData.get("preferredClockTimes") ?? "")],
  );
  if (timesParsed.error) {
    errors.preferredClockTimes = [timesParsed.error];
  }

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  return {
    patientRef,
    preferredLocation,
    alternativeLocations,
    anyLocation,
    preferredDates: datesParsed.dates,
    preferredClockTimes: timesParsed.times,
    preferredDays: [],
    preferredTimes: [],
    flexibleTimes,
    appointmentType,
    status,
    notes: notes || undefined,
  };
}

export async function createWaitingListEntryAction(
  _prev: AuthActionState | undefined,
  formData: FormData,
): Promise<AuthActionState | undefined> {
  const session = await requireStaffMutation();
  const parsed = await parseEntryForm(session.clinicId, formData);
  if (!isWaitingListInput(parsed)) {
    return parsed;
  }

  try {
    await createWaitingEntry(session, parsed);
    revalidatePath("/waiting-list");
    return { message: "Waiting-list entry added." };
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "Create failed.",
    };
  }
}

export async function updateWaitingListEntryAction(
  _prev: AuthActionState | undefined,
  formData: FormData,
): Promise<AuthActionState | undefined> {
  const session = await requireStaffMutation();
  const entryId = String(formData.get("entryId") ?? "");
  if (!entryId) return { message: "Entry id is required." };

  const parsed = await parseEntryForm(session.clinicId, formData);
  if (!isWaitingListInput(parsed)) {
    return parsed;
  }

  try {
    await updateWaitingEntry(session, entryId, parsed);
    revalidatePath("/waiting-list");
    return { message: "Entry updated." };
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "Update failed.",
    };
  }
}

export async function deleteWaitingListEntryAction(
  formData: FormData,
): Promise<void> {
  const session = await requireStaffMutation();
  const entryId = String(formData.get("entryId") ?? "");
  if (!entryId) return;
  await deleteWaitingEntry(session, entryId);
  revalidatePath("/waiting-list");
  revalidatePath("/matches");
}