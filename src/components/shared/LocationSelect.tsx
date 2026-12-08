import type { LocationOption } from "@/types/locations";

type LocationSelectProps = {
  locations: LocationOption[];
  name?: string;
  defaultValue?: string;
  label?: string;
  required?: boolean;
};

export function LocationSelect({
  locations,
  name = "location",
  defaultValue = "",
  label = "Location",
  required = true,
}: LocationSelectProps) {
  return (
    <label className="text-sm text-zinc-700">
      {label}
      <select
        name={name}
        defaultValue={defaultValue}
        required={required}
        className="mt-1 w-full rounded-lg border border-zinc-300 px-2 py-1.5 text-zinc-900"
      >
        <option value="">Select location…</option>
        {defaultValue &&
        !locations.some((l) => l.code === defaultValue) ? (
          <option value={defaultValue}>{defaultValue} (not in catalog)</option>
        ) : null}
        {locations.map((loc) => (
          <option key={loc.code} value={loc.code}>
            {loc.label}
          </option>
        ))}
      </select>
    </label>
  );
}