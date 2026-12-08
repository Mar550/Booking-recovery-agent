import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";
import type { SessionUser } from "@/types/auth";

type ClinicShellProps = {
  session: SessionUser;
  children: React.ReactNode;
};

export function ClinicShell({ session, children }: ClinicShellProps) {
  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              {session.clinicName}
            </p>
            <p className="text-sm text-zinc-600">
              Signed in as {session.displayName} ({session.role})
            </p>
          </div>
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/dashboard" className="text-zinc-700 hover:text-zinc-900">
              Dashboard
            </Link>
            <Link href="/matches" className="font-medium text-zinc-900 underline">
              Matches
            </Link>
            <Link
              href="/waiting-list"
              className="text-zinc-700 hover:text-zinc-900"
            >
              Waiting list
            </Link>
            <Link
              href="/cancellations"
              className="text-zinc-700 hover:text-zinc-900"
            >
              Cancellations
            </Link>
            <Link href="/settings" className="text-zinc-700 hover:text-zinc-900">
              Settings
            </Link>
            <form action={logoutAction}>
              <button
                type="submit"
                className="text-zinc-600 hover:text-zinc-900"
              >
                Sign out
              </button>
            </form>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-8">{children}</main>
    </div>
  );
}