"use client";

type PreferredScheduleInputsProps = {
  date: string;
  time: string;
  onDateChange: (value: string) => void;
  onTimeChange: (value: string) => void;
};

export function PreferredScheduleInputs({
  date,
  time,
  onDateChange,
  onTimeChange,
}: PreferredScheduleInputsProps) {
  return (
    <div className="sm:col-span-2 grid gap-4 sm:grid-cols-2">
      <label className="text-sm text-zinc-700">
        Preferred date
        <input
          type="date"
          value={date}
          onChange={(event) => onDateChange(event.target.value)}
          className="mt-1 w-full rounded-lg border border-zinc-300 px-2 py-1.5 text-zinc-900"
        />
      </label>

      <label className="text-sm text-zinc-700">
        Preferred time (UTC)
        <input
          type="time"
          value={time}
          onChange={(event) => onTimeChange(event.target.value)}
          className="mt-1 w-full rounded-lg border border-zinc-300 px-2 py-1.5 text-zinc-900"
        />
      </label>
    </div>
  );
}