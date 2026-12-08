import Link from "next/link";
import { LoginForm } from "@/components/auth/LoginForm";

export const instant = false;

type LoginPageProps = {
  searchParams: Promise<{ from?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { from } = await searchParams;

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-6 py-12">
      <h1 className="text-2xl font-semibold text-zinc-900">Sign in</h1>
      <p className="mt-2 text-sm text-zinc-600">
        Use your clinic ID, email, and password.
      </p>
      <div className="mt-8">
        <LoginForm redirectTo={from} />
      </div>
      <p className="mt-6 text-center text-sm text-zinc-600">
        New clinic?{" "}
        <Link href="/register" className="font-medium text-zinc-900 underline">
          Create an account
        </Link>
      </p>
    </main>
  );
}