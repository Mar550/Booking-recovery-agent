"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useMemo, useState } from "react";
import {
  importCancelledCsvAction,
  previewCancelledCsvAction,
  type CancelledCsvPreviewState,
  type CancelledImportResultState,
} from "@/app/actions/cancellations";
import { SubmitButton } from "@/components/auth/SubmitButton";
import {
  CANCELLED_SLOT_CSV_FIELDS,
  type CancelledSlotCsvField,
} from "@/types/cancelled-slots";

const REQUIRED_FIELDS: CancelledSlotCsvField[] = [
  "bookingId",
  "location",
  "date",
  "time",
  "appointmentType",
];

const fieldLabels: Record<CancelledSlotCsvField, string> = {
  bookingId: "bookingId",
  location: "location",
  date: "date",
  time: "time",
  appointmentType: "appointmentType",
  status: "status",
  durationMinutes: "durationMinutes",
  notes: "notes",
};

export function CancelledCsvImportPanel() {
  const router = useRouter();
  const [preview, previewAction] = useActionState(
    previewCancelledCsvAction,
    undefined as CancelledCsvPreviewState | undefined,
  );
  const [importResult, importAction] = useActionState(
    importCancelledCsvAction,
    undefined as CancelledImportResultState | undefined,
  );
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [csvText, setCsvText] = useState("");
  const [fileName, setFileName] = useState("");

  useEffect(() => {
    if (preview?.suggestedMapping) {
      setMapping(
        Object.fromEntries(
          Object.entries(preview.suggestedMapping).filter(
            (entry): entry is [string, string] => Boolean(entry[1]),
          ),
        ),
      );
    }
  }, [preview?.suggestedMapping]);

  useEffect(() => {
    if (importResult?.summary) {
      router.refresh();
    }
  }, [importResult?.summary, router]);

  const headers = preview?.headers ?? [];
  const suggested = preview?.suggestedMapping ?? {};
  const mergedMapping = useMemo(() => {
    const base: Record<string, string> = { ...suggested };
    for (const key of CANCELLED_SLOT_CSV_FIELDS) {
      if (mapping[key]) base[key] = mapping[key];
    }
    return base;
  }, [suggested, mapping]);

  const missingRequired = REQUIRED_FIELDS.filter((f) => !mergedMapping[f]?.trim());

  return (
    <section className="space-y-6 rounded-xl border border-zinc-200 bg-white p-6">
      <div>
        <h2 className="text-lg font-medium text-zinc-900">Import cancelled slots (CSV)</h2>
        <p className="mt-1 text-sm text-zinc-600">
          Upload once, map columns, then import. Rows appear in{" "}
          <strong>Cancelled slots</strong> below (not on Waiting list).
        </p>
      </div>

      <form action={previewAction} encType="multipart/form-data" className="space-y-3">
        <input type="hidden" name="csvText" value={csvText} />
        <input type="hidden" name="fileName" value={fileName} />
        <label className="block text-sm font-medium text-zinc-700">
          CSV file
          <input
            type="file"
            name="file"
            accept=".csv,text/csv"
            className="mt-1 block w-full text-sm"
            required={!csvText}
            onChange={async (event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              setFileName(file.name);
              setCsvText(await file.text());
            }}
          />
        </label>
        <SubmitButton label="Read columns" pendingLabel="Reading…" />
        {preview?.message ? (
          <p className="text-sm text-red-600">{preview.message}</p>
        ) : null}
      </form>

      {headers.length > 0 && csvText ? (
        <form action={importAction} encType="multipart/form-data" className="space-y-4 border-t border-zinc-100 pt-6">
          <input type="hidden" name="mapping" value={JSON.stringify(mergedMapping)} />
          <input type="hidden" name="csvText" value={csvText} />
          <input type="hidden" name="fileName" value={fileName || preview?.fileName || "import.csv"} />
          <p className="text-sm text-zinc-600">
            File: <strong>{fileName || preview?.fileName}</strong>
          </p>
          {missingRequired.length > 0 ? (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
              Map required fields before import: {missingRequired.join(", ")}
            </p>
          ) : null}
          <div className="grid gap-3 sm:grid-cols-2">
            {CANCELLED_SLOT_CSV_FIELDS.map((field) => (
              <label key={field} className="text-sm text-zinc-700">
                <span className="font-mono text-xs text-zinc-900">
                  {fieldLabels[field]}
                </span>
                <span className="ml-1 text-xs text-zinc-500">→ CSV column</span>
                <select
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-2 py-1.5 text-sm"
                  value={mergedMapping[field] ?? ""}
                  onChange={(e) =>
                    setMapping((prev) => ({ ...prev, [field]: e.target.value }))
                  }
                >
                  <option value="">— skip —</option>
                  {headers.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <SubmitButton
            label="Import cancelled slots"
            pendingLabel="Importing…"
          />
          {importResult?.message ? (
            <p className="text-sm text-red-600">{importResult.message}</p>
          ) : null}
          {importResult?.summary ? (
            <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-sm text-zinc-700">
              <p>
                Created: <strong>{importResult.summary.created}</strong> · Skipped:{" "}
                {importResult.summary.skipped} (duplicates:{" "}
                {importResult.summary.duplicates}) · Failed rows:{" "}
                {importResult.summary.failed}
              </p>
              {importResult.summary.created > 0 ? (
                <p className="mt-2 text-green-800">
                  Scroll to <strong>Cancelled slots</strong> below to see imported rows.
                </p>
              ) : importResult.summary.duplicates > 0 ? (
                <p className="mt-2 text-amber-800">
                  All rows were duplicates (same bookingId already on file). Clear filters or use new booking IDs.
                </p>
              ) : null}
              {importResult.summary.errors.length > 0 ? (
                <ul className="mt-2 list-disc pl-5">
                  {importResult.summary.errors.map((e) => (
                    <li key={`${e.row}-${e.message}`}>
                      Row {e.row}: {e.message}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}
        </form>
      ) : null}
    </section>
  );
}