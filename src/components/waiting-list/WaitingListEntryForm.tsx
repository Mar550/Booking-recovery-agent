"use client";

import {
  type FormEvent,
  startTransition,
  useActionState,
  useState,
} from "react";
import {
  createWaitingListEntryAction,
  deleteWaitingListEntryAction,
  updateWaitingListEntryAction,
} from "@/app/actions/waiting-list";
import { SubmitButton } from "@/components/auth/SubmitButton";
import { PreferredScheduleInputs } from "@/components/waiting-list/PreferredScheduleInputs";
import { AppointmentTypeSelect } from "@/components/shared/AppointmentTypeSelect";
import { LocationSelect } from "@/components/shared/LocationSelect";
import type { LocationOption } from "@/types/locations";
import { WAITING_LIST_STATUSES } from "@/models/constants";
import type { AppointmentTypeOption } from "@/types/appointment-types";
import type { WaitingListEntryView } from "@/types/waiting-list";

type WaitingListEntryFormProps = {
  mode: "create" | "edit";
  defaults?: WaitingListEntryView;
  appointmentTypes: AppointmentTypeOption[];
  locations: LocationOption[];
};

export function WaitingListEntryForm({
  mode,
  defaults,
  appointmentTypes,
  locations,
}: WaitingListEntryFormProps) {
  const action =
    mode === "create"
      ? createWaitingListEntryAction
      : updateWaitingListEntryAction;
  const [state, formAction, isPending] = useActionState(action, undefined);
  const [preferredDate, setPreferredDate] = useState(
    defaults?.preferredDates?.[0] ?? "",
  );
  const [preferredTime, setPreferredTime] = useState(
    defaults?.preferredClockTimes?.[0] ?? "",
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const date = preferredDate.trim();
    const time = preferredTime.trim();
    if (date) formData.set("preferredDates", date);
    if (time) formData.set("preferredClockTimes", time);
    formData.set(
      "preferredSchedule",
      JSON.stringify({
        dates: date ? [date] : [],
        times: time ? [time] : [],
      }),
    );
    startTransition(() => {
      void formAction(formData);
    });
  };

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
      <h3 className="font-medium text-zinc-900">
        {mode === "create"
          ? "Add waiting-list entry"
          : `Edit entry — ${defaults?.patientRef}`}
      </h3>
      {state?.message ? (
        <p className="mt-2 text-sm text-green-700">{state.message}</p>
      ) : null}
      {state?.errors ? (
        <p className="mt-2 text-sm text-red-600">
          {Object.values(state.errors).flat().join(" ")}
        </p>
      ) : null}
      <form onSubmit={handleSubmit} className="mt-4 grid gap-3 sm:grid-cols-2">
        {mode === "edit" && defaults ? (
          <input type="hidden" name="entryId" value={defaults.id} />
        ) : null}
        <Field
          label="Patient ref"
          name="patientRef"
          defaultValue={defaults?.patientRef ?? ""}
          required
        />
        <LocationSelect
          locations={locations}
          name="preferredLocation"
          defaultValue={defaults?.preferredLocation ?? ""}
          label="Preferred location"
        />
        <label className="flex items-center gap-2 text-sm text-zinc-700 sm:col-span-2">
          <input
            type="checkbox"
            name="anyLocation"
            defaultChecked={defaults?.anyLocation ?? false}
          />
          Any location
        </label>
        <PreferredScheduleInputs
          date={preferredDate}
          time={preferredTime}
          onDateChange={setPreferredDate}
          onTimeChange={setPreferredTime}
        />
        <AppointmentTypeSelect
          types={appointmentTypes}
          defaultValue={defaults?.appointmentType ?? ""}
        />
        <label className="text-sm text-zinc-700">
          Status
          <select
            name="status"
            defaultValue={defaults?.status ?? "waiting"}
            className="mt-1 w-full rounded-lg border border-zinc-300 px-2 py-1.5 text-zinc-900"
          >
            {WAITING_LIST_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm text-zinc-700 sm:col-span-2">
          <input
            type="checkbox"
            name="flexibleTimes"
            defaultChecked={defaults?.flexibleTimes ?? false}
          />
          Flexible on times
        </label>
        <Field label="Notes" name="notes" defaultValue={defaults?.notes ?? ""} />
        <div className="sm:col-span-2">
          <SubmitButton
            label={mode === "create" ? "Add entry" : "Save changes"}
            pendingLabel="Saving…"
            disabled={isPending}
          />
        </div>
      </form>
      {mode === "edit" && defaults ? (
        <form action={deleteWaitingListEntryAction} className="mt-4">
          <input type="hidden" name="entryId" value={defaults.id} />
          <button
            type="submit"
            className="text-sm text-red-600 hover:text-red-800"
          >
            Remove from waiting list
          </button>
        </form>
      ) : null}
    </div>
  );
}

function Field({
  label,
  name,
  defaultValue,
  className,
  placeholder,
  required,
}: {
  label: string;
  name: string;
  defaultValue: string;
  className?: string;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <label className={`text-sm text-zinc-700 ${className ?? ""}`}>
      {label}
      <input
        name={name}
        defaultValue={defaultValue}
        placeholder={placeholder}
        required={required}
        className="mt-1 w-full rounded-lg border border-zinc-300 px-2 py-1.5 text-zinc-900"
      />
    </label>
  );
}