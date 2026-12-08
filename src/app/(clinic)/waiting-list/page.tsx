import { CsvImportPanel } from "@/components/waiting-list/CsvImportPanel";
import { WaitingListEntryForm } from "@/components/waiting-list/WaitingListEntryForm";
import { WaitingListTable } from "@/components/waiting-list/WaitingListTable";
import { requireSession } from "@/lib/auth/access";
import {
  WAITING_LIST_STATUSES,
  type WaitingListStatus,
} from "@/models/constants";
import { listAppointmentTypeOptions } from "@/services/appointmentTypeService";
import { listLocationOptions } from "@/services/locationService";
import { listWaitingEntries } from "@/services/waitingListService";
import Link from "next/link";

export const instant = false;

type WaitingListPageProps = {
  searchParams: Promise<{ edit?: string; status?: string; new?: string }>;
};

export default async function WaitingListPage({
  searchParams,
}: WaitingListPageProps) {
  const session = await requireSession();
  const { edit, status, new: showNew } = await searchParams;

  const statusFilter = WAITING_LIST_STATUSES.includes(
    (status ?? "") as WaitingListStatus,
  )
    ? (status as WaitingListStatus)
    : undefined;

  const [entries, appointmentTypes, locations] = await Promise.all([
    listWaitingEntries(session, statusFilter),
    listAppointmentTypeOptions(session.clinicId),
    listLocationOptions(session.clinicId),
  ]);

  const locationLabels = Object.fromEntries(
    locations.map((l) => [l.code, l.label]),
  );
  const appointmentTypeLabels = Object.fromEntries(
    appointmentTypes.map((t) => [t.code, t.label]),
  );
  const editing = edit ? entries.find((e) => e.id === edit) : undefined;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-900">Waiting list</h1>
        <p className="mt-2 text-sm text-zinc-600">
          Import patients, add entries manually, and manage queue status for{" "}
          {session.clinicName}.
        </p>
        <p className="mt-1 text-xs text-zinc-500">
          Sample CSV:{" "}
          <a className="underline" href="/waiting-list-sample.csv">
            waiting-list-sample.csv
          </a>
        </p>
      </div>

      <div className="flex flex-wrap gap-2 text-sm">
        <FilterLink label="All" href="/waiting-list" active={!statusFilter} />
        {WAITING_LIST_STATUSES.filter((s) =>
          ["waiting", "contacted", "booked", "cancelled"].includes(s),
        ).map((s) => (
          <FilterLink
            key={s}
            label={s}
            href={`/waiting-list?status=${s}`}
            active={statusFilter === s}
          />
        ))}
        <Link
          href="/waiting-list?new=1"
          className="rounded-full bg-zinc-900 px-3 py-1 text-white"
        >
          + Manual add
        </Link>
      </div>

      {showNew === "1" ? (
        <WaitingListEntryForm
          mode="create"
          appointmentTypes={appointmentTypes}
          locations={locations}
        />
      ) : null}
      {editing ? (
        <WaitingListEntryForm
          mode="edit"
          defaults={editing}
          appointmentTypes={appointmentTypes}
          locations={locations}
        />
      ) : null}

      <CsvImportPanel />

      <section>
        <h2 className="mb-3 text-lg font-medium text-zinc-900">
          Entries ({entries.length})
        </h2>
        <WaitingListTable
          entries={entries}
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