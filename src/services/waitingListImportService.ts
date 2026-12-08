import "server-only";

import crypto from "node:crypto";
import { Types } from "mongoose";
import connectDB from "@/lib/mongodb";
import type { CsvColumnMapping } from "@/types/waiting-list";
import { parseCsv } from "@/utils/csv";
import {
  parseFlexibleTimes,
  parseListField,
  parsePreferredDays,
  parsePreferredTimes,
  parseWaitingStatus,
} from "@/utils/waitingListParse";
import { ImportHistory } from "@/models/ImportHistory";
import {
  WAITING_LIST_BLOCKED_DAY_COLUMNS,
  WAITING_LIST_CSV_ALIASES,
  WAITING_LIST_CSV_FIELDS,
} from "@/types/waiting-list";
import { buildDefaultColumnMapping, normalizeHeader } from "@/utils/csvColumnMapping";
import {
  assertWaitingListCsv,
  validateRequiredMapping,
} from "@/utils/csvImportGuards";
import {
  createWaitingEntry,
  findActiveDuplicate,
  type UpsertWaitingEntryInput,
} from "@/services/waitingListService";
import type { SessionUser } from "@/types/auth";
import type { WaitingListImportSummary } from "@/types/waiting-list";

const REQUIRED_MAPPING: (keyof CsvColumnMapping)[] = [
  "patientRef",
  "preferredLocation",
  "appointmentType",
];

export function previewCsvHeaders(csvText: string): string[] {
  return parseCsv(csvText).headers;
}

export async function importWaitingListCsv(
  session: SessionUser,
  fileName: string,
  csvText: string,
  mappingJson: string,
): Promise<WaitingListImportSummary> {
  await connectDB();

  let mapping: CsvColumnMapping;
  try {
    mapping = JSON.parse(mappingJson) as CsvColumnMapping;
  } catch {
    throw new Error("Invalid column mapping.");
  }

  const mappingError = validateRequiredMapping(mapping, REQUIRED_MAPPING);
  if (mappingError) {
    throw new Error(mappingError);
  }

  const checksum = crypto.createHash("sha256").update(csvText).digest("hex");
  const { rows } = parseCsv(csvText);

  const importHistory = await ImportHistory.create({
    clinicId: session.clinicId,
    importType: "waiting_list",
    fileName,
    checksum,
    status: "processing",
    initiatedBy: new Types.ObjectId(session.userId),
    startedAt: new Date(),
    rowCounts: {
      total: rows.length,
      created: 0,
      updated: 0,
      skipped: 0,
      failed: 0,
    },
    errors: [],
  });

  const rowErrors: { row: number; message: string }[] = [];
  let created = 0;
  let skipped = 0;
  let duplicates = 0;

  function pick(row: Record<string, string>, key: keyof CsvColumnMapping): string {
    const col = mapping[key];
    if (!col) return "";
    return row[col] ?? "";
  }

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const rowNum = i + 2;

    const patientRef = pick(row, "patientRef");
    const preferredLocation = pick(row, "preferredLocation");
    const appointmentType = pick(row, "appointmentType");

    if (!patientRef || !preferredLocation || !appointmentType) {
      rowErrors.push({
        row: rowNum,
        message: "Missing patientRef, preferredLocation, or appointmentType.",
      });
      continue;
    }

    const altRaw = pick(row, "alternativeLocations").trim().toLowerCase();
    const anyLocation =
      altRaw === "any" || altRaw === "yes" || altRaw === "true" || altRaw === "*";
    const altParsed = anyLocation ? [] : parseListField(pick(row, "alternativeLocations"));
    const daysParsed = parsePreferredDays(pick(row, "preferredDays"));
    if (daysParsed.error) {
      rowErrors.push({ row: rowNum, message: daysParsed.error });
      continue;
    }
    const timesParsed = parsePreferredTimes(pick(row, "preferredTimes"));
    if (timesParsed.error) {
      rowErrors.push({ row: rowNum, message: timesParsed.error });
      continue;
    }
    const statusParsed = parseWaitingStatus(pick(row, "status"));
    if (statusParsed.error) {
      rowErrors.push({ row: rowNum, message: statusParsed.error });
      continue;
    }

    const duplicate = await findActiveDuplicate(
      session.clinicId,
      patientRef,
      appointmentType,
    );
    if (duplicate) {
      duplicates += 1;
      skipped += 1;
      continue;
    }

    const input: UpsertWaitingEntryInput = {
      patientRef,
      preferredLocation,
      alternativeLocations: altParsed,
      anyLocation,
      preferredDates: daysParsed.preferredDates,
      preferredClockTimes: timesParsed.preferredClockTimes,
      preferredDays: daysParsed.days,
      preferredTimes: timesParsed.times,
      flexibleTimes: parseFlexibleTimes(pick(row, "flexibleTimes")),
      appointmentType,
      status: statusParsed.status,
    };

    try {
      await createWaitingEntry(session, input);
      created += 1;
    } catch (error) {
      rowErrors.push({
        row: rowNum,
        message:
          error instanceof Error ? error.message : "Could not create entry.",
      });
    }
  }

  const failed = rowErrors.length;
  importHistory.rowCounts = {
    total: rows.length,
    created,
    updated: 0,
    skipped,
    failed,
  };
  importHistory.set(
    "errors",
    rowErrors.slice(0, 100).map((e) => ({
      row: e.row,
      message: e.message,
    })),
  );
  importHistory.status =
    failed === 0 ? "completed" : created > 0 ? "partial" : "failed";
  importHistory.completedAt = new Date();
  await importHistory.save();

  return {
    importId: importHistory._id.toString(),
    created,
    skipped,
    failed,
    duplicates,
    errors: rowErrors.slice(0, 20),
  };
}

export function defaultColumnMapping(headers: string[]): CsvColumnMapping {
  const mapping = buildDefaultColumnMapping(
    headers,
    WAITING_LIST_CSV_FIELDS,
    WAITING_LIST_CSV_ALIASES,
  );

  const daysCol = mapping.preferredDays;
  if (daysCol && WAITING_LIST_BLOCKED_DAY_COLUMNS.has(normalizeHeader(daysCol))) {
    delete mapping.preferredDays;
  }

  const timesCol = mapping.preferredTimes;
  if (timesCol && WAITING_LIST_BLOCKED_DAY_COLUMNS.has(normalizeHeader(timesCol))) {
    delete mapping.preferredTimes;
  }

  return mapping;
}

export { assertWaitingListCsv } from "@/utils/csvImportGuards";