import { deleteCancelledSlotAction } from "@/app/actions/cancellations";
import { DeleteEntryButton } from "@/components/shared/DeleteEntryButton";
import Link from "next/link";
import type { CancelledSlotView } from "@/types/cancelled-slots";

type CancelledSlotTableProps = {
  slots: CancelledSlotView[];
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

export function CancelledSlotTable({
  slots,
  editingId,
  locationLabels,
  appointmentTypeLabels,
}: CancelledSlotTableProps) {
  if (slots.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500">
        No cancelled slots yet. Use{" "}
        <Link href="/cancellations?new=1" className="underline">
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
            <th className="px-4 py-3 font-medium">bookingId</th>
            <th className="px-4 py-3 font-medium">location</th>
            <th className="px-4 py-3 font-medium">date</th>
            <th className="px-4 py-3 font-medium">time</th>
            <th className="px-4 py-3 font-medium">appointmentType</th>
            <th className="px-4 py-3 font-medium">status</th>
            <th className="px-4 py-3 font-medium">Edit</th>
            <th className="px-4 py-3 font-medium">Delete</th>
          </tr>
        </thead>
        <tbody>
          {slots.map((slot) => (
            <tr
              key={slot.id}
              className={`border-b border-zinc-100 ${editingId === slot.id ? "bg-amber-50" : ""}`}
            >
              <td className="px-4 py-3 font-mono text-xs text-zinc-900">
                {slot.bookingId}
              </td>
              <td className="px-4 py-3 text-zinc-900">
                {labelFor(slot.location, locationLabels)}
              </td>
              <td className="px-4 py-3 text-zinc-900">{slot.date}</td>
              <td className="px-4 py-3 text-zinc-900">
                {slot.time}
                <span className="block text-xs text-zinc-600">
                  {slot.durationMinutes} min · UTC
                </span>
              </td>
              <td className="px-4 py-3 text-zinc-900">
                {labelFor(slot.appointmentType, appointmentTypeLabels)}
              </td>
              <td className="px-4 py-3">
                <span className="rounded-full bg-zinc-200 px-2 py-0.5 text-xs font-medium uppercase text-zinc-900">
                  {slot.status}
                </span>
              </td>
              <td className="px-4 py-3">
                <Link
                  href={`/cancellations?edit=${slot.id}`}
                  className="font-medium text-zinc-900 underline hover:text-zinc-700"
                >
                  Edit
                </Link>
              </td>
              <td className="px-4 py-3">
                <DeleteEntryButton
                  action={deleteCancelledSlotAction}
                  fieldName="slotId"
                  id={slot.id}
                  confirmMessage={`Remove cancelled slot ${slot.bookingId}?`}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}