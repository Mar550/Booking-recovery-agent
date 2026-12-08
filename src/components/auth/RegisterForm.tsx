"use client";

import { useActionState } from "react";
import { registerAction } from "@/app/actions/auth";
import { FormField } from "@/components/auth/FormField";
import { SubmitButton } from "@/components/auth/SubmitButton";

export function RegisterForm() {
  const [state, action] = useActionState(registerAction, undefined);

  return (
    <form action={action} className="space-y-4">
      {state?.message ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.message}
        </p>
      ) : null}
      <FormField
        id="clinicName"
        label="Clinic name"
        name="clinicName"
        autoComplete="organization"
        errors={state?.errors?.clinicName}
      />
      <FormField
        id="displayName"
        label="Your name"
        name="displayName"
        autoComplete="name"
        errors={state?.errors?.displayName}
      />
      <FormField
        id="email"
        label="Work email"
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
        autoComplete="new-password"
        errors={state?.errors?.password}
      />
      <SubmitButton label="Create clinic account" pendingLabel="Creating…" />
    </form>
  );
}