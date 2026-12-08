import { CancelledCsvImportPanel } from "@/components/cancellations/CancelledCsvImportPanel";
import { CancelledSlotForm } from "@/components/cancellations/CancelledSlotForm";
import { CancelledSlotTable } from "@/components/cancellations/CancelledSlotTable";
import { requireSession } from "@/lib/auth/access";
import {
  CANCELLED_SLOT_STATUSES,
  type CancelledSlotStatus,
} from "@/models/constants";
import { listAppointmentTypeOptions } from "@/services/appointmentTypeService";
import { listLocationOptions } from "@/services/locationService";
import { listCancelledSlots } from "@/services/cancelledSlotService";
import Link from "next/link";

export const instant = false;

type CancellationsPageProps = {
  searchParams: Promise<{ edit?: string; status?: string; new?: string }>;
};

export default async function CancellationsPage({
  searchParams,
}: CancellationsPageProps) {
  const session = await requireSession();
  const { edit, status, new: showNew } = await searchParams;

  const statusFilter = CANCELLED_SLOT_STATUSES.includes(
    (status ?? "") as CancelledSlotStatus,
  )
    ? (status as CancelledSlotStatus)
    : undefined;

  const [slots, appointmentTypes, locations] = await Promise.all([
    listCancelledSlots(session, statusFilter),
    listAppointmentTypeOptions(session.clinicId),
    listLocationOptions(session.clinicId),
  ]);

  const locationLabels = Object.fromEntries(
    locations.map((l) => [l.code, l.label]),
  );
  const appointmentTypeLabels = Object.fromEntries(
    appointmentTypes.map((t) => [t.code, t.label]),
  );

  const filteredOut =
    statusFilter != null &&
    slots.length === 0 &&
    (await listCancelledSlots(session)).length > 0;
  const editing = edit ? slots.find((s) => s.id === edit) : undefined;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-900">
          Cancelled appointments
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          Add slots manually or import CSV for {session.clinicName}. Times are
          stored in UTC (use YYYY-MM-DD and HH:mm).
        </p>
        <p className="mt-1 text-xs text-zinc-500">
          Sample CSV:{" "}
          <a className="underline" href="/cancelled-slots-sample.csv">
            cancelled-slots-sample.csv
          </a>
        </p>
      </div>

      <div className="flex flex-wrap gap-2 text-sm">
        <FilterLink label="All" href="/cancellations" active={!statusFilter} />
        {CANCELLED_SLOT_STATUSES.map((s) => (
          <FilterLink
            key={s}
            label={s}
            href={`/cancellations?status=${s}`}
            active={statusFilter === s}
          />
        ))}
        <Link
          href="/cancellations?new=1"
          className="rounded-full bg-zinc-900 px-3 py-1 text-white"
        >
          + Manual add
        </Link>
      </div>

      {filteredOut ? (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          No rows match status &quot;{statusFilter}&quot;.{" "}
          <Link href="/cancellations" className="font-medium underline">
            Show all
          </Link>
        </p>
      ) : null}

      {showNew === "1" ? (
        <CancelledSlotForm
          mode="create"
          appointmentTypes={appointmentTypes}
          locations={locations}
        />
      ) : null}
      {editing ? (
        <CancelledSlotForm
          mode="edit"
          defaults={editing}
          appointmentTypes={appointmentTypes}
          locations={locations}
        />
      ) : null}

      <CancelledCsvImportPanel />

      <section>
        <h2 className="mb-3 text-lg font-medium text-zinc-900">
          Cancelled slots ({slots.length})
        </h2>
        <CancelledSlotTable
          slots={slots}
          editingId={edit}
          locationLabels={locationLabels}
          appointmentTypeLabels={appointmentTypeLabels}
        />
      </section>
    </div>
  );
}

function FilterLink({
  label,
  href,
  active,
}: {
  label: string;
  href: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={`rounded-full px-3 py-1 capitalize ${
        active
          ? "bg-zinc-900 text-white"
          : "bg-white text-zinc-700 ring-1 ring-zinc-200 hover:bg-zinc-50"
      }`}
    >
      {label}
    </Link>
  );
}