import { deleteCancelledSlotAction } from "@/app/actions/cancellations";
import { DeleteEntryButton } from "@/components/shared/DeleteEntryButton";
import Link from "next/link";
import type { CancelledSlotSummary } from "@/services/matchingDashboardService";

type OpenSlotsListProps = {
  slots: CancelledSlotSummary[];
  selectedSlotId?: string;
};

export function OpenSlotsList({ slots, selectedSlotId }: OpenSlotsListProps) {
  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-6">
      <h2 className="text-lg font-medium text-zinc-900">
        Cancelled slots (open for recovery)
      </h2>
      <p className="mt-1 text-sm text-zinc-600">
        Select a slot to view ranked patient matches.
      </p>
      {slots.length === 0 ? (
        <p className="mt-4 text-sm text-zinc-500">
          No open cancelled slots. Import under{" "}
          <Link href="/cancellations" className="underline">
            Cancellations
          </Link>
          .
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-zinc-100">
          {slots.map((slot) => {
            const active = slot.id === selectedSlotId;
            return (
              <li
                key={slot.id}
                className={`flex items-start justify-between gap-3 py-3 ${
                  active ? "rounded-lg bg-amber-50 px-2" : ""
                }`}
              >
                <Link
                  href={`/matches?slot=${slot.id}`}
                  className="min-w-0 flex-1 text-sm text-zinc-800 transition-colors hover:text-zinc-900"
                >
                  <span className="font-mono text-xs">{slot.bookingId}</span>
                  <span className="mx-2 text-zinc-400">·</span>
                  <span className="font-medium">{slot.appointmentType}</span>
                  <span className="mt-1 block text-xs text-zinc-600">
                    {slot.location} — {slot.date} {slot.time} UTC ·{" "}
                    {slot.viableMatchCount} match
                    {slot.viableMatchCount === 1 ? "" : "es"}
                  </span>
                </Link>
                <DeleteEntryButton
                  action={deleteCancelledSlotAction}
                  fieldName="slotId"
                  id={slot.id}
                  confirmMessage={`Remove cancelled slot ${slot.bookingId}?`}
                />
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}