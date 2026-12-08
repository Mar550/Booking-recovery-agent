import { MatchingStatsCards } from "@/components/matching/MatchingStatsCards";
import { OpenSlotsList } from "@/components/matching/OpenSlotsList";
import { PatientMatchTable } from "@/components/matching/PatientMatchTable";
import { WaitingListOverview } from "@/components/matching/WaitingListOverview";
import { requireSession } from "@/lib/auth/access";
import { getMatchingDashboardData } from "@/services/matchingDashboardService";

export const instant = false;

type MatchesPageProps = {
  searchParams: Promise<{
    slot?: string;
    recovered?: string;
    patient?: string;
    booking?: string;
    error?: string;
  }>;
};

export default async function MatchesPage({ searchParams }: MatchesPageProps) {
  const session = await requireSession();
  const { slot: slotId, recovered, patient, booking, error } =
    await searchParams;

  const data = await getMatchingDashboardData(session, slotId);
  const selectedId = data.selectedSlot?.id;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-900">Matching dashboard</h1>
        <p className="mt-2 text-sm text-zinc-600">
          Recovery overview for {session.clinicName}. Matches use waiting-list
          preferences against open cancelled slots ({MATCHING_ENGINE_NOTE}).
        </p>
      </div>

      {error ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      ) : null}
      {recovered === "1" && patient && booking ? (
        <p className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-900">
          Recovery recorded: patient <strong>{patient}</strong> assigned to booking{" "}
          <strong>{booking}</strong>. Slot marked recovered; waiting-list status is
          booked. Patient contact remains manual.
        </p>
      ) : null}

      <MatchingStatsCards stats={data.stats} />

      <section className="grid gap-6 lg:grid-cols-2">
        <WaitingListOverview
          stats={data.stats}
          waitingByStatus={data.waitingByStatus}
        />
        <OpenSlotsList slots={data.openSlots} selectedSlotId={selectedId} />
      </section>

      <PatientMatchTable slot={data.selectedSlot} matches={data.patientMatches} />
    </div>
  );
}

const MATCHING_ENGINE_NOTE = "algorithm matching-v1";