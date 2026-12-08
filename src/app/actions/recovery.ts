"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireStaffMutation } from "@/lib/auth/access";
import { reportServerError } from "@/lib/monitoring/reportError";
import {
  RecoveryAssignmentError,
  confirmRecoveryAssignment,
} from "@/services/recoveryAssignmentService";

export async function confirmRecoveryAssignmentAction(
  formData: FormData,
): Promise<void> {
  const session = await requireStaffMutation();

  const cancelledSlotId = String(formData.get("cancelledSlotId") ?? "");
  const waitingListEntryId = String(formData.get("waitingListEntryId") ?? "");
  const staffNotes = String(formData.get("staffNotes") ?? "");
  const returnSlot = String(formData.get("returnSlot") ?? "");

  if (!cancelledSlotId || !waitingListEntryId) {
    redirect(
      `/matches?error=${encodeURIComponent("Missing slot or patient selection.")}`,
    );
  }

  try {
    const result = await confirmRecoveryAssignment(session, {
      cancelledSlotId,
      waitingListEntryId,
      staffNotes,
    });

    revalidatePath("/matches");
    revalidatePath("/cancellations");
    revalidatePath("/waiting-list");

    const slotQuery = returnSlot || cancelledSlotId;
    redirect(
      `/matches?slot=${encodeURIComponent(slotQuery)}&recovered=1&patient=${encodeURIComponent(result.patientRef)}&booking=${encodeURIComponent(result.bookingId)}`,
    );
  } catch (error) {
    if (!(error instanceof RecoveryAssignmentError)) {
      await reportServerError(error, {
        area: "recovery.confirm",
        clinicId: session.clinicId,
        userId: session.userId,
      });
    }
    const message =
      error instanceof RecoveryAssignmentError
        ? error.message
        : "Could not complete assignment.";
    redirect(
      `/matches?slot=${encodeURIComponent(returnSlot || cancelledSlotId)}&error=${encodeURIComponent(message)}`,
    );
  }
}