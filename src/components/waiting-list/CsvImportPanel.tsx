"use client";

import { useActionState, useMemo, useState } from "react";
import {
  importWaitingListCsvAction,
  previewWaitingListCsvAction,
  type CsvPreviewState,
  type ImportResultState,
} from "@/app/actions/waiting-list";
import { SubmitButton } from "@/components/auth/SubmitButton";
import {
  WAITING_LIST_CSV_FIELDS,
  type WaitingListCsvField,
} from "@/types/waiting-list";

const fieldLabels: Record<WaitingListCsvField, string> = {
  patientRef: "Patient reference",
  preferredLocation: "Preferred location",
  alternativeLocations: 'Alt. locations (or "any")',
  preferredDays: "Preferred dates (YYYY-MM-DD)",
  preferredTimes: "Preferred times (HH:mm)",
  flexibleTimes: "Flexible times",
  appointmentType: "Appointment type",
  status: "Status",
};

export function CsvImportPanel() {
  const [preview, previewAction] = useActionState(
    previewWaitingListCsvAction,
    undefined as CsvPreviewState | undefined,
  );
  const [importResult, importAction] = useActionState(
    importWaitingListCsvAction,
    undefined as ImportResultState | undefined,
  );
  const [mapping, setMapping] = useState<Record<string, string>>({});

  const headers = preview?.headers ?? [];
  const suggested = preview?.suggestedMapping ?? {};

  const mergedMapping = useMemo(() => {
    const base: Record<string, string> = { ...suggested };
    for (const key of WAITING_LIST_CSV_FIELDS) {
      if (mapping[key]) base[key] = mapping[key];
    }
    return base;
  }, [suggested, mapping]);

  return (
    <section className="space-y-6 rounded-xl border border-zinc-200 bg-white p-6">
      <div>
        <h2 className="text-lg font-medium text-zinc-900">Import CSV</h2>
        <p className="mt-1 text-sm text-zinc-600">
          Use a waiting-list file (
          <code className="text-xs">patientRef</code>,{" "}
          <code className="text-xs">preferredDays</code> = YYYY-MM-DD or mon–sun;{" "}
          <code className="text-xs">preferredTimes</code> = HH:mm or
          morning/afternoon/evening). Cancelled
          slots CSV belongs on{" "}
          <a href="/cancellations" className="font-medium underline">
            Cancellations
          </a>
          .
        </p>
        <p className="mt-1 text-xs text-zinc-500">
          Sample: <a className="underline" href="/waiting-list-sample.csv">waiting-list-sample.csv</a>
        </p>
      </div>

      <form action={previewAction} className="space-y-3">
        <label className="block text-sm font-medium text-zinc-700">
          CSV file
          <input
            type="file"
            name="file"
            accept=".csv,text/csv"
            className="mt-1 block w-full text-sm"
            required
          />
        </label>
        <SubmitButton label="Read columns" pendingLabel="Reading…" />
        {preview?.message ? (
          <p className="text-sm text-red-600">{preview.message}</p>
        ) : null}
      </form>

      {headers.length > 0 ? (
        <form action={importAction} className="space-y-4 border-t border-zinc-100 pt-6">
          <input type="hidden" name="mapping" value={JSON.stringify(mergedMapping)} />
          <p className="text-sm text-zinc-600">
            File: <strong>{preview?.fileName}</strong> — map each field to a
            column.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {WAITING_LIST_CSV_FIELDS.map((field) => (
              <label key={field} className="text-sm text-zinc-700">
                {fieldLabels[field]}
                <select
                  name={`map_${field}`}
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
          <label className="block text-sm text-zinc-700">
            Re-upload the same file to import
            <input
              type="file"
              name="file"
              accept=".csv,text/csv"
              className="mt-1 block w-full text-sm"
              required
            />
          </label>
          <SubmitButton label="Import waiting list" pendingLabel="Importing…" />
          {importResult?.message ? (
            <p className="text-sm text-red-600">{importResult.message}</p>
          ) : null}
          {importResult?.summary ? (
            <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-sm text-zinc-700">
              <p>
                Created: {importResult.summary.created} · Skipped:{" "}
                {importResult.summary.skipped} (duplicates:{" "}
                {importResult.summary.duplicates}) · Failed rows:{" "}
                {importResult.summary.failed}
              </p>
              <ul className="mt-2 list-disc pl-5">
                {importResult.summary.errors.map((e) => (
                  <li key={`${e.row}-${e.message}`}>
                    Row {e.row}: {e.message}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </form>
      ) : null}
    </section>
  );
}