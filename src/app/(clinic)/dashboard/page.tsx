import Link from "next/link";
import { requireSession } from "@/lib/auth/access";

type DashboardPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default async function DashboardPage({
  searchParams,
}: DashboardPageProps) {
  const session = await requireSession();
  const { error } = await searchParams;

  return (
    <div>
      <h1 className="text-2xl font-semibold text-zinc-900">Clinic workspace</h1>
      <p className="mt-2 text-zinc-600">
        Welcome back, {session.displayName}. You are viewing data for{" "}
        <strong>{session.clinicName}</strong> only.
      </p>
      {error === "forbidden" ? (
        <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          You do not have permission to open that page.
        </p>
      ) : null}
      <Link
        href="/matches"
        className="mt-8 block rounded-xl border border-zinc-900 bg-zinc-900 p-6 text-white shadow-sm hover:bg-zinc-800"
      >
        <h2 className="text-lg font-semibold">Matching dashboard</h2>
        <p className="mt-2 text-sm text-zinc-200">
          View cancelled slots, waiting-list overview, and ranked patient matches
        </p>
      </Link>

      <section className="mt-8 grid gap-4 sm:grid-cols-3">
        <Link
          href="/settings"
          className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm hover:border-zinc-300"
        >
          <h2 className="font-medium text-zinc-900">Clinic settings</h2>
          <p className="mt-1 text-sm text-zinc-600">
            Defaults and recovery options
          </p>
        </Link>
        <Link
          href="/waiting-list"
          className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm hover:border-zinc-300"
        >
          <h2 className="font-medium text-zinc-900">Waiting list</h2>
          <p className="mt-1 text-sm text-zinc-600">
            Import CSV, manage preferences, and track status
          </p>
        </Link>
        <Link
          href="/cancellations"
          className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm hover:border-zinc-300"
        >
          <h2 className="font-medium text-zinc-900">Cancellations</h2>
          <p className="mt-1 text-sm text-zinc-600">
            Cancelled slots ready for recovery
          </p>
        </Link>
      </section>
      <p className="mt-6 text-xs text-zinc-500">
        Clinic ID for sign-in: <code>{session.clinicSlug}</code>
      </p>
    </div>
  );
}