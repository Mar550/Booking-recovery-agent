import { deleteWaitingListEntryAction } from "@/app/actions/waiting-list";
import { ConfirmRecoveryRow } from "@/components/matching/ConfirmRecoveryRow";
import { DeleteEntryButton } from "@/components/shared/DeleteEntryButton";
import type {
  CancelledSlotSummary,
  PatientMatchRow,
} from "@/services/matchingDashboardService";

type PatientMatchTableProps = {
  slot?: CancelledSlotSummary;
  matches: PatientMatchRow[];
};

const RANK_CLASS: Record<string, string> = {
  Best: "bg-emerald-100 text-emerald-900",
  Good: "bg-sky-100 text-sky-900",
  Possible: "bg-amber-100 text-amber-900",
};

export function PatientMatchTable({ slot, matches }: PatientMatchTableProps) {
  if (!slot) {
    return (
      <section className="rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500">
        No cancelled slot selected.
      </section>
    );
  }

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-6">
      <h2 className="text-lg font-medium text-zinc-900">Patient matches</h2>
      <p className="mt-1 text-sm text-zinc-600">
        <span className="font-mono">{slot.bookingId}</span> — {slot.appointmentType}{" "}
        at {slot.location} ({slot.date} {slot.time} UTC)
      </p>
      <p className="mt-2 text-xs text-zinc-500">
        Contact the patient manually, then confirm assignment to mark the slot as
        recovered and update the waiting list.
      </p>

      {matches.length === 0 ? (
        <p className="mt-6 text-sm text-zinc-500">
          No suitable patients on the waiting list for this slot. Add patients under{" "}
          <a href="/waiting-list" className="underline">
            Waiting list
          </a>
          .
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="min-w-full text-left text-sm text-zinc-900">
            <thead className="border-b border-zinc-200 text-zinc-700">
              <tr>
                <th className="px-3 py-2 font-medium">Patient reference</th>
                <th className="px-3 py-2 font-medium">Match</th>
                <th className="px-3 py-2 font-medium">Reason</th>
                <th className="px-3 py-2 font-medium">Assign</th>
                <th className="px-3 py-2 font-medium">Delete</th>
              </tr>
            </thead>
            <tbody>
              {matches.map((row) => (
                <tr key={row.waitingListEntryId} className="border-b border-zinc-100">
                  <td className="px-3 py-3 font-mono text-xs">{row.patientRef}</td>
                  <td className="px-3 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        RANK_CLASS[row.rankLabel] ?? "bg-zinc-100 text-zinc-900"
                      }`}
                    >
                      {row.rankLabel}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-zinc-800" title={row.detail}>
                    {row.reason}
                  </td>
                  <td className="px-3 py-3">
                    <ConfirmRecoveryRow
                      cancelledSlotId={slot.id}
                      waitingListEntryId={row.waitingListEntryId}
                      patientRef={row.patientRef}
                    />
                  </td>
                  <td className="px-3 py-3">
                    <DeleteEntryButton
                      action={deleteWaitingListEntryAction}
                      fieldName="entryId"
                      id={row.waitingListEntryId}
                      confirmMessage={`Remove patient ${row.patientRef} from the waiting list?`}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}