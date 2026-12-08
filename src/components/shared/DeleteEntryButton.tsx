"use client";

import type { FormEvent, ReactNode } from "react";

type DeleteEntryButtonProps = {
  action: (formData: FormData) => void | Promise<void>;
  fieldName: string;
  id: string;
  confirmMessage: string;
  label?: ReactNode;
};

export function DeleteEntryButton({
  action,
  fieldName,
  id,
  confirmMessage,
  label = "Delete",
}: DeleteEntryButtonProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (!confirm(confirmMessage)) {
      event.preventDefault();
    }
  };

  return (
    <form action={action} onSubmit={handleSubmit} className="inline">
      <input type="hidden" name={fieldName} value={id} />
      <button
        type="submit"
        className="text-sm font-medium text-red-600 hover:text-red-800"
      >
        {label}
      </button>
    </form>
  );
}