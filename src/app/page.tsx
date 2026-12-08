import Link from "next/link";
import { getSession } from "@/lib/auth/session";
import { redirect } from "next/navigation";

export const instant = false;

export default async function Home() {
  const session = await getSession();
  if (session) {
    redirect("/dashboard");
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <h1 className="text-3xl font-bold text-gray-600">Appointment Recovery</h1>

      <p className="mt-2 text-gray-600">
        Recover cancelled appointments using your waiting list.
      </p>

      <div className="mt-8 flex gap-4 text-sm">
        <Link
          href="/register"
          className="rounded-lg bg-zinc-900 px-4 py-2 font-medium text-white hover:bg-zinc-800"
        >
          Create clinic account
        </Link>
        <Link
          href="/login"
          className="rounded-lg border border-zinc-300 bg-white px-4 py-2 font-medium text-zinc-800 hover:bg-zinc-100"
        >
          Sign in
        </Link>
      </div>
    </main>
  );
}