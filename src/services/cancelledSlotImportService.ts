import "server-only";

import crypto from "node:crypto";
import { Types } from "mongoose";
import connectDB from "@/lib/mongodb";
import { ImportHistory } from "@/models/ImportHistory";
import {
  CANCELLED_SLOT_CSV_ALIASES,
  CANCELLED_SLOT_CSV_FIELDS,
  type CancelledSlotColumnMapping,
} from "@/types/cancelled-slots";
import { buildDefaultColumnMapping } from "@/utils/csvColumnMapping";
import { parseCsv } from "@/utils/csv";
import { validateRequiredMapping } from "@/utils/csvImportGuards";
import type { SessionUser } from "@/types/auth";
import type { CancelledSlotImportSummary } from "@/types/cancelled-slots";
import {
  createCancelledSlot,
  findOpenBookingDuplicate,
  parseCancelledStatus,
  type UpsertCancelledSlotInput,
} from "@/services/cancelledSlotService";

const REQUIRED: (keyof CancelledSlotColumnMapping)[] = [
  "bookingId",
  "location",
  "date",
  "time",
  "appointmentType",
];

export function defaultCancelledColumnMapping(
  headers: string[],
): CancelledSlotColumnMapping {
  return buildDefaultColumnMapping(
    headers,
    CANCELLED_SLOT_CSV_FIELDS,
    CANCELLED_SLOT_CSV_ALIASES,
  );
}

export function previewCancelledCsvHeaders(csvText: string): string[] {
  return parseCsv(csvText).headers;
}

export { assertCancelledSlotsCsv } from "@/utils/csvImportGuards";

export async function importCancelledSlotsCsv(
  session: SessionUser,
  fileName: string,
  csvText: string,
  mappingJson: string,
): Promise<CancelledSlotImportSummary> {
  await connectDB();

  let mapping: CancelledSlotColumnMapping;
  try {
    mapping = JSON.parse(mappingJson) as CancelledSlotColumnMapping;
  } catch {
    throw new Error("Invalid column mapping.");
  }

  const mappingError = validateRequiredMapping(mapping, REQUIRED);
  if (mappingError) {
    throw new Error(mappingError);
  }

  const checksum = crypto.createHash("sha256").update(csvText).digest("hex");
  const { rows } = parseCsv(csvText);

  const importHistory = await ImportHistory.create({
    clinicId: session.clinicId,
    importType: "cancelled_appointments",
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

  function pick(
    row: Record<string, string>,
    key: keyof CancelledSlotColumnMapping,
  ): string {
    const col = mapping[key];
    if (!col) return "";
    return row[col] ?? "";
  }

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const rowNum = i + 2;

    const bookingId = pick(row, "bookingId");
    const location = pick(row, "location");
    const date = pick(row, "date");
    const time = pick(row, "time");
    const appointmentType = pick(row, "appointmentType");

    if (!bookingId || !location || !date || !time || !appointmentType) {
      rowErrors.push({
        row: rowNum,
        message:
          "Missing bookingId, location, date, time, or appointmentType.",
      });
      continue;
    }

    const statusParsed = parseCancelledStatus(pick(row, "status"));
    if (statusParsed.error) {
      rowErrors.push({ row: rowNum, message: statusParsed.error });
      continue;
    }

    const durationRaw = pick(row, "durationMinutes");
    const durationMinutes = durationRaw ? Number(durationRaw) : 30;
    if (!Number.isFinite(durationMinutes) || durationMinutes < 5) {
      rowErrors.push({ row: rowNum, message: "Invalid durationMinutes." });
      continue;
    }

    const duplicate = await findOpenBookingDuplicate(session.clinicId, bookingId);
    if (duplicate) {
      duplicates += 1;
      skipped += 1;
      continue;
    }

    const input: UpsertCancelledSlotInput = {
      bookingId,
      location,
      date,
      time,
      durationMinutes,
      appointmentType,
      status: statusParsed.status,
      notes: pick(row, "notes") || undefined,
    };

    try {
      await createCancelledSlot(session, input);
      created += 1;
    } catch (error) {
      rowErrors.push({
        row: rowNum,
        message:
          error instanceof Error ? error.message : "Could not create slot.",
      });
    }
  }

  importHistory.rowCounts = {
    total: rows.length,
    created,
    updated: 0,
    skipped,
    failed: rowErrors.length,
  };
  importHistory.set(
    "errors",
    rowErrors.slice(0, 100).map((e) => ({
      row: e.row,
      message: e.message,
    })),
  );
  importHistory.status =
    rowErrors.length === 0
      ? "completed"
      : created > 0
        ? "partial"
        : "failed";
  importHistory.completedAt = new Date();
  await importHistory.save();

  return {
    importId: importHistory._id.toString(),
    created,
    skipped,
    failed: rowErrors.length,
    duplicates,
    errors: rowErrors.slice(0, 20),
  };
}