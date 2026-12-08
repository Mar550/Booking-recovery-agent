import type { MatchingDashboardStats } from "@/services/matchingDashboardService";

type MatchingStatsCardsProps = {
  stats: MatchingDashboardStats;
};

export function MatchingStatsCards({ stats }: MatchingStatsCardsProps) {
  const items = [
    {
      label: "Total cancelled appointments",
      value: stats.totalCancelledSlots,
    },
    {
      label: "Awaiting recovery",
      value: stats.awaitingRecovery,
    },
    {
      label: "Successfully recovered",
      value: stats.recoveredSlots,
    },
    {
      label: "Suggested patient matches",
      value: stats.suggestedMatchCount,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm"
        >
          <p className="text-sm text-zinc-600">{item.label}</p>
          <p className="mt-2 text-3xl font-semibold text-zinc-900">{item.value}</p>
        </div>
      ))}
    </div>
  );
}