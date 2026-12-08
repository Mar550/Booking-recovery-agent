"use client";

import { useFormStatus } from "react-dom";

type SubmitButtonProps = {
  label: string;
  pendingLabel?: string;
  disabled?: boolean;
};

export function SubmitButton({
  label,
  pendingLabel = "Working…",
  disabled: disabledOverride,
}: SubmitButtonProps) {
  const { pending } = useFormStatus();
  const disabled = disabledOverride ?? pending;
  return (
    <button
      type="submit"
      disabled={disabled}
      className="w-full rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? pendingLabel : label}
    </button>
  );
}