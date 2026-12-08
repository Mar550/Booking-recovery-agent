import type { AppointmentTypeOption } from "@/types/appointment-types";

type AppointmentTypeSelectProps = {
  types: AppointmentTypeOption[];
  name?: string;
  defaultValue?: string;
  label?: string;
  required?: boolean;
};

export function AppointmentTypeSelect({
  types,
  name = "appointmentType",
  defaultValue = "",
  label = "Appointment type",
  required = true,
}: AppointmentTypeSelectProps) {
  return (
    <label className="text-sm text-zinc-700">
      {label}
      <select
        name={name}
        defaultValue={defaultValue}
        required={required}
        className="mt-1 w-full rounded-lg border border-zinc-300 px-2 py-1.5 text-zinc-900"
      >
        <option value="">Select type…</option>
        {defaultValue &&
        !types.some((t) => t.code === defaultValue) ? (
          <option value={defaultValue}>{defaultValue} (not in catalog)</option>
        ) : null}
        {types.map((type) => (
          <option key={type.code} value={type.code}>
            {type.label}
          </option>
        ))}
      </select>
    </label>
  );
}