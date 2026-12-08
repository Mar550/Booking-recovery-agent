import { deleteWaitingListEntryAction } from "@/app/actions/waiting-list";
import { DeleteEntryButton } from "@/components/shared/DeleteEntryButton";
import Link from "next/link";
import type { WaitingListEntryView } from "@/types/waiting-list";

type WaitingListTableProps = {
  entries: WaitingListEntryView[];
  editingId?: string;
  locationLabels?: Record<string, string>;
  appointmentTypeLabels?: Record<string, string>;
};

function labelFor(
  code: string,
  labels?: Record<string, string>,
): string {
  return labels?.[code] ?? code;
}

export function WaitingListTable({
  entries,
  editingId,
  locationLabels,
  appointmentTypeLabels,
}: WaitingListTableProps) {
  if (entries.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500">
        No waiting-list entries yet. Use{" "}
        <Link href="/waiting-list?new=1" className="underline">
          Manual add
        </Link>{" "}
        or import a CSV.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white">
      <table className="min-w-full text-left text-sm text-zinc-900">
        <thead className="border-b border-zinc-200 bg-zinc-50 text-zinc-700">
          <tr>
            <th className="px-4 py-3 font-medium">Patient ref</th>
            <th className="px-4 py-3 font-medium">Location</th>
            <th className="px-4 py-3 font-medium">Type</th>
            <th className="px-4 py-3 font-medium">Times / days</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Edit</th>
            <th className="px-4 py-3 font-medium">Delete</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <tr
              key={entry.id}
              className={`border-b border-zinc-100 ${editingId === entry.id ? "bg-amber-50" : ""}`}
            >
              <td className="px-4 py-3 font-mono text-xs text-zinc-900">
                {entry.patientRef}
              </td>
              <td className="px-4 py-3 text-zinc-900">
                {labelFor(entry.preferredLocation, locationLabels)}
                {entry.anyLocation ? (
                  <span className="block text-xs text-zinc-500">Any location</span>
                ) : entry.alternativeLocations.length > 0 ? (
                  <span className="block text-xs text-zinc-500">
                    Alt:{" "}
                    {entry.alternativeLocations
                      .map((c) => labelFor(c, locationLabels))
                      .join(", ")}
                  </span>
                ) : null}
              </td>
              <td className="px-4 py-3 text-zinc-900">
                {labelFor(entry.appointmentType, appointmentTypeLabels)}
              </td>
              <td className="px-4 py-3 text-xs text-zinc-800">
                {entry.preferredClockTimes.join(", ") ||
                  entry.preferredTimes.join(", ") ||
                  "—"}
                {entry.flexibleTimes ? " (flex)" : ""}
                <span className="block">
                  {entry.preferredDates.join(", ") ||
                    entry.preferredDays.join(", ") ||
                    "—"}
                </span>
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={entry.status} />
              </td>
              <td className="px-4 py-3">
                <Link
                  href={`/waiting-list?edit=${entry.id}`}
                  className="font-medium text-zinc-900 underline hover:text-zinc-700"
                >
                  Edit
                </Link>
              </td>
              <td className="px-4 py-3">
                <DeleteEntryButton
                  action={deleteWaitingListEntryAction}
                  fieldName="entryId"
                  id={entry.id}
                  confirmMessage={`Remove patient ${entry.patientRef} from the waiting list?`}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span className="rounded-full bg-zinc-200 px-2 py-0.5 text-xs font-medium uppercase tracking-wide text-zinc-900">
      {status}
    </span>
  );
}