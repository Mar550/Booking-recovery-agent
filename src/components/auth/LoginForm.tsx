"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/actions/auth";
import { FormField } from "@/components/auth/FormField";
import { SubmitButton } from "@/components/auth/SubmitButton";

type LoginFormProps = {
  redirectTo?: string;
};

export function LoginForm({ redirectTo }: LoginFormProps) {
  const [state, action] = useActionState(loginAction, undefined);

  return (
    <form action={action} className="space-y-4">
      {redirectTo ? (
        <input type="hidden" name="from" value={redirectTo} />
      ) : null}
      {state?.message ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.message}
        </p>
      ) : null}
      <FormField
        id="clinicSlug"
        label="Clinic ID"
        name="clinicSlug"
        placeholder="e.g. riverside-dental"
        autoComplete="organization"
        errors={state?.errors?.clinicSlug}
      />
      <FormField
        id="email"
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        errors={state?.errors?.email}
      />
      <FormField
        id="password"
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        errors={state?.errors?.password}
      />
      <SubmitButton label="Sign in" pendingLabel="Signing in…" />
    </form>
  );
}