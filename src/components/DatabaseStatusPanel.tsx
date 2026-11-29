import connectDB from "@/lib/mongodb";
import { connection } from "next/server";

type DbStatus = {
  text: string;
  tone: "ok" | "warn" | "error";
  message?: string;
};

async function getDatabaseStatus(): Promise<DbStatus> {
  try {
    const mongoose = await connectDB();
    if (mongoose.connection.readyState === 1) {
      return { text: "Connected", tone: "ok" };
    }
    return { text: "Connecting", tone: "warn" };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Database connection failed";
    return { text: "Not configured", tone: "error", message };
  }
}

const toneClasses = {
  ok: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  warn: "bg-amber-50 text-amber-900 ring-amber-200",
  error: "bg-red-50 text-red-800 ring-red-200",
} as const;

export async function DatabaseStatusPanel() {
  await connection();
  const db = await getDatabaseStatus();

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
      <h2 className="text-sm font-medium text-zinc-500">System status</h2>
      <dl className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <dt className="text-xs uppercase tracking-wide text-zinc-400">
            Application
          </dt>
          <dd className="mt-1 font-medium">Running locally</dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wide text-zinc-400">
            MongoDB
          </dt>
          <dd className="mt-1">
            <span
              className={`inline-flex rounded-full px-3 py-1 text-sm font-medium ring-1 ring-inset ${toneClasses[db.tone]}`}
            >
              {db.text}
            </span>
          </dd>
        </div>
      </dl>
      {db.message ? (
        <p className="mt-4 text-sm text-red-700">{db.message}</p>
      ) : null}
    </section>
  );
}