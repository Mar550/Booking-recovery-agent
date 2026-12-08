import type { MatchingDashboardStats } from "@/services/matchingDashboardService";

type WaitingListOverviewProps = {
  stats: MatchingDashboardStats;
  waitingByStatus: { status: string; count: number }[];
};

export function WaitingListOverview({
  stats,
  waitingByStatus,
}: WaitingListOverviewProps) {
  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-6 text-zinc-900">
      <h2 className="text-lg font-medium text-zinc-900">Waiting-list overview</h2>
      <p className="mt-1 text-sm text-zinc-600">
        {stats.waitingListActive} active in queue · {stats.waitingListTotal} total
        entries
      </p>
      <ul className="mt-4 space-y-2 text-sm">
        {waitingByStatus.length === 0 ? (
          <li className="text-zinc-500">No waiting-list entries yet.</li>
        ) : (
          waitingByStatus.map((row) => (
            <li
              key={row.status}
              className="flex justify-between border-b border-zinc-100 py-1 capitalize"
            >
              <span>{row.status}</span>
              <span className="font-medium">{row.count}</span>
            </li>
          ))
        )}
      </ul>
    </section>
  );
}