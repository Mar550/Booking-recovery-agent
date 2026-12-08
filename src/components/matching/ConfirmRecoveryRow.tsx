"use client";

import { useFormStatus } from "react-dom";
import { confirmRecoveryAssignmentAction } from "@/app/actions/recovery";

type ConfirmRecoveryRowProps = {
  cancelledSlotId: string;
  waitingListEntryId: string;
  patientRef: string;
};

export function ConfirmRecoveryRow({
  cancelledSlotId,
  waitingListEntryId,
  patientRef,
}: ConfirmRecoveryRowProps) {
  return (
    <form action={confirmRecoveryAssignmentAction} className="space-y-2">
      <input type="hidden" name="cancelledSlotId" value={cancelledSlotId} />
      <input type="hidden" name="waitingListEntryId" value={waitingListEntryId} />
      <input type="hidden" name="returnSlot" value={cancelledSlotId} />
      <label className="block text-xs text-zinc-600">
        Notes (optional)
        <input
          name="staffNotes"
          placeholder="Called & confirmed"
          className="mt-1 w-full min-w-[10rem] rounded border border-zinc-300 px-2 py-1 text-xs text-zinc-900"
        />
      </label>
      <AssignButton patientRef={patientRef} />
    </form>
  );
}

function AssignButton({ patientRef }: { patientRef: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800 disabled:opacity-60"
    >
      {pending ? "Assigning…" : `Confirm ${patientRef}`}
    </button>
  );
}