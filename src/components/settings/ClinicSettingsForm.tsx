"use client";

import { useActionState } from "react";
import { updateClinicSettingsAction } from "@/app/actions/clinic-settings";
import { FormField } from "@/components/auth/FormField";
import { SubmitButton } from "@/components/auth/SubmitButton";

type ClinicSettingsFormProps = {
  readOnly?: boolean;
  defaults: {
    name: string;
    defaultAppointmentMinutes: number;
    recoveryEnabled: boolean;
  };
};

export function ClinicSettingsForm({
  readOnly = false,
  defaults,
}: ClinicSettingsFormProps) {
  const [state, action] = useActionState(updateClinicSettingsAction, undefined);

  if (readOnly) {
    return (
      <div className="space-y-3 rounded-xl border border-zinc-200 bg-white p-6 text-sm text-zinc-700">
        <p>
          <span className="font-medium text-zinc-900">Clinic:</span>{" "}
          {defaults.name}
        </p>
        <p>
          <span className="font-medium text-zinc-900">
            Default appointment length:
          </span>{" "}
          {defaults.defaultAppointmentMinutes} minutes
        </p>
        <p>
          <span className="font-medium text-zinc-900">Recovery enabled:</span>{" "}
          {defaults.recoveryEnabled ? "Yes" : "No"}
        </p>
        <p className="text-zinc-500">
          Only clinic admins can change these settings.
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6">
      {state?.message && !state.errors ? (
        <p className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">
          {state.message}
        </p>
      ) : null}
      <FormField
        id="name"
        label="Clinic name"
        name="name"
        defaultValue={defaults.name}
        errors={state?.errors?.name}
      />
      <FormField
        id="defaultAppointmentMinutes"
        label="Default appointment (minutes)"
        name="defaultAppointmentMinutes"
        type="number"
        defaultValue={String(defaults.defaultAppointmentMinutes)}
        errors={state?.errors?.defaultAppointmentMinutes}
      />
      <label className="flex items-center gap-2 text-sm text-zinc-700">
        <input
          type="checkbox"
          name="recoveryEnabled"
          defaultChecked={defaults.recoveryEnabled}
          className="h-4 w-4 rounded border-zinc-300"
        />
        Enable appointment recovery for this clinic
      </label>
      <SubmitButton label="Save settings" pendingLabel="Saving…" />
    </form>
  );
}