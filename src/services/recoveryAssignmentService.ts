import "server-only";

import mongoose, { Types } from "mongoose";
import connectDB from "@/lib/mongodb";
import { OPEN_CANCELLED_SLOT_STATUSES } from "@/models/constants";
import {
  isOpenCancelledSlotStatus,
  isRecoverableWaitingListStatus,
  RECOVERABLE_WAITING_LIST_STATUSES,
  PATIENT_ASSIGNED_ELSEWHERE_STATUSES,
} from "@/services/recovery/recoveryGuards";
import { CancelledSlot } from "@/models/CancelledSlot";
import { RecoveryAudit } from "@/models/RecoveryAudit";
import { WaitingListEntry } from "@/models/WaitingListEntry";
import {
  toCancelledSlotMatchInput,
  toWaitingListMatchCandidate,
} from "@/services/matching/adapters";
import { evaluateMatch } from "@/services/matching";
import type { SessionUser } from "@/types/auth";

export class RecoveryAssignmentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RecoveryAssignmentError";
  }
}

export type ConfirmRecoveryInput = {
  cancelledSlotId: string;
  waitingListEntryId: string;
  staffNotes?: string;
};

export async function confirmRecoveryAssignment(
  session: SessionUser,
  input: ConfirmRecoveryInput,
): Promise<{ bookingId: string; patientRef: string }> {
  await connectDB();

  const slot = await CancelledSlot.findOne({
    _id: input.cancelledSlotId,
    clinicId: session.clinicId,
  });

  if (!slot) {
    throw new RecoveryAssignmentError("Cancelled slot not found.");
  }

  if (!isOpenCancelledSlotStatus(slot.status)) {
    throw new RecoveryAssignmentError(
      "This slot is no longer available for recovery.",
    );
  }

  const entry = await WaitingListEntry.findOne({
    _id: input.waitingListEntryId,
    clinicId: session.clinicId,
  });

  if (!entry) {
    throw new RecoveryAssignmentError("Waiting-list entry not found.");
  }

  if (!isRecoverableWaitingListStatus(entry.status)) {
    throw new RecoveryAssignmentError(
      "This patient is no longer available for assignment on the waiting list.",
    );
  }

  const otherAssignment = await WaitingListEntry.findOne({
    clinicId: session.clinicId,
    patientId: entry.patientId,
    _id: { $ne: entry._id },
    status: { $in: [...PATIENT_ASSIGNED_ELSEWHERE_STATUSES] },
  });

  if (otherAssignment) {
    throw new RecoveryAssignmentError(
      "Patient is already assigned on another waiting-list entry.",
    );
  }

  const evaluation = evaluateMatch(
    toCancelledSlotMatchInput(
      slot as Parameters<typeof toCancelledSlotMatchInput>[0],
    ),
    toWaitingListMatchCandidate(
      entry as Parameters<typeof toWaitingListMatchCandidate>[0],
    ),
  );

  if (evaluation.rank === "no_match") {
    throw new RecoveryAssignmentError(
      "Patient no longer matches this slot. Refresh and try another match.",
    );
  }

  const dbSession = await mongoose.startSession();
  try {
    dbSession.startTransaction();

    const updatedSlot = await CancelledSlot.findOneAndUpdate(
      {
        _id: slot._id,
        clinicId: session.clinicId,
        status: { $in: [...OPEN_CANCELLED_SLOT_STATUSES] },
      },
      { $set: { status: "recovered" } },
      { session: dbSession, new: true },
    );

    if (!updatedSlot) {
      throw new RecoveryAssignmentError(
        "Slot was taken by another action. Please refresh.",
      );
    }

    const updatedEntry = await WaitingListEntry.findOneAndUpdate(
      {
        _id: entry._id,
        clinicId: session.clinicId,
        status: { $in: [...RECOVERABLE_WAITING_LIST_STATUSES] },
      },
      { $set: { status: "booked" } },
      { session: dbSession, new: true },
    );

    if (!updatedEntry) {
      throw new RecoveryAssignmentError(
        "Waiting-list entry is no longer available. Please refresh.",
      );
    }

    await RecoveryAudit.create(
      [
        {
          clinicId: session.clinicId,
          action: "recovery_assigned",
          cancelledSlotId: slot._id,
          bookingId: slot.bookingId,
          waitingListEntryId: entry._id,
          patientId: entry.patientId,
          patientRef: entry.patientRef,
          matchRank: evaluation.rank,
          matchReason: evaluation.explanation.slice(0, 500),
          performedByUserId: new Types.ObjectId(session.userId),
          performedByName: session.displayName,
          staffNotes: input.staffNotes?.trim() || undefined,
        },
      ],
      { session: dbSession },
    );

    await dbSession.commitTransaction();

    return { bookingId: slot.bookingId, patientRef: entry.patientRef };
  } catch (error) {
    await dbSession.abortTransaction();
    throw error;
  } finally {
    dbSession.endSession();
  }
}