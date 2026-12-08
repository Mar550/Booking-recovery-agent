import "server-only";

import { Types } from "mongoose";
import connectDB from "@/lib/mongodb";
import { withClinicFilter } from "@/lib/db/clinicQuery";
import {
  ACTIVE_WAITING_LIST_STATUSES,
  OPEN_CANCELLED_SLOT_STATUSES,
} from "@/models/constants";
import { CancelledSlot } from "@/models/CancelledSlot";
import { WaitingListEntry } from "@/models/WaitingListEntry";
import {
  toCancelledSlotMatchInput,
  toWaitingListMatchCandidate,
} from "@/services/matching/adapters";
import {
  buildShortMatchReason,
  formatMatchRankLabel,
  rankMatchesForSlot,
} from "@/services/matching";
import type { MatchEvaluation, MatchRank } from "@/services/matching/types";
import type { SessionUser } from "@/types/auth";

export type MatchingDashboardStats = {
  totalCancelledSlots: number;
  awaitingRecovery: number;
  recoveredSlots: number;
  waitingListActive: number;
  waitingListTotal: number;
  suggestedMatchCount: number;
};

export type CancelledSlotSummary = {
  id: string;
  bookingId: string;
  location: string;
  date: string;
  time: string;
  appointmentType: string;
  status: string;
  viableMatchCount: number;
};

export type PatientMatchRow = {
  waitingListEntryId: string;
  patientRef: string;
  rankLabel: string;
  rank: MatchRank;
  reason: string;
  detail: string;
};

export type MatchingDashboardData = {
  stats: MatchingDashboardStats;
  waitingByStatus: { status: string; count: number }[];
  openSlots: CancelledSlotSummary[];
  selectedSlot?: CancelledSlotSummary;
  patientMatches: PatientMatchRow[];
};

function formatDate(slotStart: Date): string {
  return slotStart.toISOString().slice(0, 10);
}

function formatTime(slotStart: Date): string {
  return slotStart.toISOString().slice(11, 16);
}

export async function getMatchingDashboardData(
  session: SessionUser,
  selectedSlotId?: string,
): Promise<MatchingDashboardData> {
  await connectDB();
  const clinicId = session.clinicId;

  const [allCancelled, openSlotsDocs, waitingActive, waitingAll, waitingGrouped] =
    await Promise.all([
      CancelledSlot.countDocuments(withClinicFilter(clinicId)),
      CancelledSlot.find(
        withClinicFilter(clinicId, {
          status: { $in: [...OPEN_CANCELLED_SLOT_STATUSES] },
        }),
      )
        .sort({ slotStart: 1 })
        .lean(),
      WaitingListEntry.countDocuments(
        withClinicFilter(clinicId, {
          status: { $in: [...ACTIVE_WAITING_LIST_STATUSES] },
        }),
      ),
      WaitingListEntry.countDocuments(withClinicFilter(clinicId)),
      WaitingListEntry.aggregate<{ _id: string; count: number }>([
        { $match: { clinicId: new Types.ObjectId(clinicId) } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
    ]);

  const recoveredSlots = await CancelledSlot.countDocuments(
    withClinicFilter(clinicId, { status: "recovered" }),
  );

  const candidates = await WaitingListEntry.find(
    withClinicFilter(clinicId, {
      status: { $in: [...ACTIVE_WAITING_LIST_STATUSES] },
    }),
  )
    .lean()
    .then((rows) => rows.map(toWaitingListMatchCandidate));

  let suggestedMatchCount = 0;
  const openSlots: CancelledSlotSummary[] = [];

  for (const doc of openSlotsDocs) {
    const slotInput = toCancelledSlotMatchInput(
      doc as Parameters<typeof toCancelledSlotMatchInput>[0],
    );
    const ranked = rankMatchesForSlot(slotInput, candidates);
    const viable = ranked.filter((m) => m.rank !== "no_match");
    suggestedMatchCount += viable.length;
    openSlots.push({
      id: doc._id.toString(),
      bookingId: doc.bookingId,
      location: doc.location,
      date: formatDate(doc.slotStart),
      time: formatTime(doc.slotStart),
      appointmentType: doc.appointmentType,
      status: doc.status,
      viableMatchCount: viable.length,
    });
  }

  const selectedDoc = selectedSlotId
    ? openSlotsDocs.find((d) => d._id.toString() === selectedSlotId)
    : openSlotsDocs[0];

  const selectedSlot = selectedDoc
    ? openSlots.find((s) => s.id === selectedDoc._id.toString())
    : openSlots[0];

  let patientMatches: PatientMatchRow[] = [];
  if (selectedDoc) {
    const evaluations = rankMatchesForSlot(
      toCancelledSlotMatchInput(
        selectedDoc as Parameters<typeof toCancelledSlotMatchInput>[0],
      ),
      candidates,
    );
    patientMatches = evaluations
      .filter((e) => e.rank !== "no_match")
      .map((e) => toPatientMatchRow(e));
  }

  return {
    stats: {
      totalCancelledSlots: allCancelled,
      awaitingRecovery: openSlotsDocs.length,
      recoveredSlots,
      waitingListActive: waitingActive,
      waitingListTotal: waitingAll,
      suggestedMatchCount,
    },
    waitingByStatus: waitingGrouped.map((r) => ({
      status: r._id,
      count: r.count,
    })),
    openSlots,
    selectedSlot,
    patientMatches,
  };
}

function toPatientMatchRow(evaluation: MatchEvaluation): PatientMatchRow {
  return {
    waitingListEntryId: evaluation.candidateId,
    patientRef: evaluation.patientRef,
    rank: evaluation.rank,
    rankLabel: formatMatchRankLabel(evaluation.rank),
    reason: buildShortMatchReason(evaluation),
    detail: evaluation.explanation,
  };
}