"use client";

import { useActionState } from "react";
import {
  createCancelledSlotAction,
  deleteCancelledSlotAction,
  updateCancelledSlotAction,
} from "@/app/actions/cancellations";
import { SubmitButton } from "@/components/auth/SubmitButton";
import { CANCELLED_SLOT_STATUSES } from "@/models/constants";
import { AppointmentTypeSelect } from "@/components/shared/AppointmentTypeSelect";
import { LocationSelect } from "@/components/shared/LocationSelect";
import type { LocationOption } from "@/types/locations";
import type { AppointmentTypeOption } from "@/types/appointment-types";
import type { CancelledSlotView } from "@/types/cancelled-slots";

type CancelledSlotFormProps = {
  mode: "create" | "edit";
  defaults?: CancelledSlotView;
  appointmentTypes: AppointmentTypeOption[];
  locations: LocationOption[];
};

export function CancelledSlotForm({
  mode,
  defaults,
  appointmentTypes,
  locations,
}: CancelledSlotFormProps) {
  const action =
    mode === "create" ? createCancelledSlotAction : updateCancelledSlotAction;
  const [state, formAction] = useActionState(action, undefined);

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4">
      <h3 className="font-medium text-zinc-900">
        {mode === "create" ? "Add cancelled slot" : `Edit ${defaults?.bookingId}`}
      </h3>
      {state?.message ? (
        <p className="mt-2 text-sm text-green-700">{state.message}</p>
      ) : null}
      {state?.errors ? (
        <p className="mt-2 text-sm text-red-600">
          {Object.values(state.errors).flat().join(" ")}
        </p>
      ) : null}
      <form action={formAction} className="mt-4 grid gap-3 sm:grid-cols-2">
        {mode === "edit" && defaults ? (
          <input type="hidden" name="slotId" value={defaults.id} />
        ) : null}
        <Field label="bookingId" name="bookingId" defaultValue={defaults?.bookingId ?? ""} />
        <LocationSelect
          locations={locations}
          name="location"
          defaultValue={defaults?.location ?? ""}
        />
        <Field
          label="Date (UTC)"
          name="date"
          type="date"
          defaultValue={defaults?.date ?? ""}
        />
        <Field
          label="Time (UTC)"
          name="time"
          type="time"
          defaultValue={defaults?.time ?? ""}
        />
        <AppointmentTypeSelect
          types={appointmentTypes}
          defaultValue={defaults?.appointmentType ?? ""}
          label="Appointment type"
        />
        <Field
          label="durationMinutes"
          name="durationMinutes"
          type="number"
          defaultValue={String(defaults?.durationMinutes ?? 30)}
        />
        <label className="text-sm text-zinc-700">
          status
          <select
            name="status"
            defaultValue={defaults?.status ?? "cancelled"}
            className="mt-1 w-full rounded-lg border border-zinc-300 px-2 py-1.5 text-zinc-900"
          >
            {CANCELLED_SLOT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <Field
          label="notes"
          name="notes"
          defaultValue={defaults?.notes ?? ""}
          className="sm:col-span-2"
        />
        <div className="sm:col-span-2">
          <SubmitButton
            label={mode === "create" ? "Create slot" : "Save changes"}
            pendingLabel="Saving…"
          />
        </div>
      </form>
      {mode === "edit" && defaults ? (
        <form action={deleteCancelledSlotAction} className="mt-4">
          <input type="hidden" name="slotId" value={defaults.id} />
          <button type="submit" className="text-sm text-red-600 hover:text-red-800">
            Remove slot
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
  type = "text",
  className,
}: {
  label: string;
  name: string;
  defaultValue: string;
  type?: string;
  className?: string;
}) {
  return (
    <label className={`text-sm text-zinc-700 ${className ?? ""}`}>
      {label}
      <input
        name={name}
        type={type}
        defaultValue={defaultValue}
        className="mt-1 w-full rounded-lg border border-zinc-300 px-2 py-1.5 text-zinc-900"
      />
    </label>
  );
}