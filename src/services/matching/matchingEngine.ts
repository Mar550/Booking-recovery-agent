import type { PreferredTimeSlot } from "@/models/constants";
import { buildMatchExplanation } from "./explanations";
import {
  locationsMatch,
  normalizeAppointmentType,
  normalizeLocation,
} from "./normalize";
import {
  clockTimesShareHour,
  formatUtcDateYmd,
  formatUtcTimeHm,
} from "@/utils/waitingListPreferenceFormat";
import { parseSlotStart, preferredWeekdayFromDate, timeSlotFromDate } from "./timeSlot";
import type {
  CancelledSlotMatchInput,
  MatchEvaluation,
  MatchRank,
  WaitingListMatchCandidate,
} from "./types";
import { MATCH_RANK_ORDER } from "./types";

export function validateCancelledSlot(
  slot: CancelledSlotMatchInput,
): string[] {
  const errors: string[] = [];
  if (!slot.id?.trim()) errors.push("cancelled slot id is required");
  if (!slot.location?.trim()) errors.push("location is required");
  if (!slot.appointmentType?.trim()) errors.push("appointmentType is required");
  if (!parseSlotStart(slot.slotStartIso)) {
    errors.push("slotStartIso must be a valid ISO datetime");
  }
  return errors;
}

export function validateCandidate(
  candidate: WaitingListMatchCandidate,
): string[] {
  const errors: string[] = [];
  if (!candidate.id?.trim()) errors.push("candidate id is required");
  if (!candidate.patientRef?.trim()) errors.push("patientRef is required");
  if (!candidate.appointmentType?.trim()) errors.push("appointmentType is required");
  if (!candidate.preferredLocation?.trim()) {
    errors.push("preferredLocation is required");
  }
  return errors;
}

function noMatch(
  candidate: WaitingListMatchCandidate,
  slot: Date,
  slotTime: PreferredTimeSlot,
  weekday: ReturnType<typeof preferredWeekdayFromDate>,
  failureReasons: string[],
  invalidData: string[],
): MatchEvaluation {
  const base: MatchEvaluation = {
    candidateId: candidate.id,
    patientRef: candidate.patientRef,
    rank: "no_match",
    score: 0,
    explanation: "",
    appointmentTypeOk: false,
    location: { ok: false, usedAlternative: false },
    date: {
      ok: false,
      weekday,
      hadDayPreference:
        candidate.preferredDates.length > 0 ||
        candidate.preferredDays.length > 0,
    },
    time: {
      ok: false,
      slot: slotTime,
      usedFlexibility: false,
      hadTimePreference: candidate.preferredTimes.length > 0,
    },
    failureReasons,
    invalidData,
  };
  base.explanation = buildMatchExplanation(base);
  return base;
}

export function evaluateMatch(
  slotInput: CancelledSlotMatchInput,
  candidate: WaitingListMatchCandidate,
): MatchEvaluation {
  const slotErrors = validateCancelledSlot(slotInput);
  const candidateErrors = validateCandidate(candidate);
  const invalidData = [...slotErrors, ...candidateErrors];

  const slotDate = parseSlotStart(slotInput.slotStartIso);
  const weekday = slotDate
    ? preferredWeekdayFromDate(slotDate)
    : ("mon" as const);
  const slotTime = slotDate ? timeSlotFromDate(slotDate) : ("morning" as const);

  if (invalidData.length > 0 || !slotDate) {
    return noMatch(
      candidate,
      slotDate ?? new Date(0),
      slotTime,
      weekday,
      ["Missing or invalid slot or candidate data."],
      invalidData,
    );
  }

  const failureReasons: string[] = [];

  const appointmentTypeOk =
    normalizeAppointmentType(slotInput.appointmentType) ===
    normalizeAppointmentType(candidate.appointmentType);
  if (!appointmentTypeOk) {
    failureReasons.push(
      `Appointment type mismatch (slot: ${slotInput.appointmentType}, candidate: ${candidate.appointmentType}).`,
    );
  }

  let locationOk = locationsMatch(slotInput.location, candidate.preferredLocation);
  let usedAlternative = false;
  let matchedLocation: string | undefined;

  if (!locationOk) {
    const alt = candidate.alternativeLocations.find((loc) =>
      locationsMatch(loc, slotInput.location),
    );
    if (alt) {
      locationOk = true;
      usedAlternative = true;
      matchedLocation = alt;
    } else if (candidate.anyLocation) {
      locationOk = true;
      usedAlternative = true;
      matchedLocation = slotInput.location;
    }
  } else {
    matchedLocation = candidate.preferredLocation;
  }

  if (!locationOk) {
    failureReasons.push(`Location "${slotInput.location}" is not accepted.`);
  }

  const hadDatePreference =
    candidate.preferredDates.length > 0 || candidate.preferredDays.length > 0;
  const slotYmd = formatUtcDateYmd(slotDate);
  let dateOk = true;
  if (candidate.preferredDates.length > 0) {
    dateOk = candidate.preferredDates.includes(slotYmd);
    if (!dateOk) {
      failureReasons.push(
        `Patient is not available on ${slotYmd} (preferred dates: ${candidate.preferredDates.join(", ")}).`,
      );
    }
  } else if (candidate.preferredDays.length > 0) {
    dateOk = candidate.preferredDays.includes(weekday);
    if (!dateOk) {
      failureReasons.push(
        `Patient is not available on ${weekday} (preferred: ${candidate.preferredDays.join(", ")}).`,
      );
    }
  }

  const hadTimePreference =
    candidate.preferredClockTimes.length > 0 ||
    candidate.preferredTimes.length > 0;
  const slotHm = formatUtcTimeHm(slotDate);
  let timeMatchesPreference = true;
  if (candidate.preferredClockTimes.length > 0) {
    timeMatchesPreference = candidate.preferredClockTimes.some(
      (t) => t === slotHm || clockTimesShareHour(t, slotHm),
    );
    if (!timeMatchesPreference) {
      failureReasons.push(
        `Patient does not prefer ${slotHm} UTC (preferred: ${candidate.preferredClockTimes.join(", ")}).`,
      );
    }
  } else if (candidate.preferredTimes.length > 0) {
    timeMatchesPreference = candidate.preferredTimes.includes(slotTime);
    if (!timeMatchesPreference) {
      failureReasons.push(
        `Patient does not prefer ${slotTime} and has no time flexibility.`,
      );
    }
  }
  let usedTimeFlex = false;
  let timeOk = timeMatchesPreference;

  if (!timeMatchesPreference && candidate.flexibleTimes) {
    timeOk = true;
    usedTimeFlex = true;
  }

  if (
    !appointmentTypeOk ||
    !locationOk ||
    !dateOk ||
    !timeOk
  ) {
    const evaluation = noMatch(
      candidate,
      slotDate,
      slotTime,
      weekday,
      failureReasons,
      [],
    );
    evaluation.appointmentTypeOk = appointmentTypeOk;
    evaluation.location = {
      ok: locationOk,
      usedAlternative,
      matchedLocation,
    };
    evaluation.date = { ok: dateOk, weekday, hadDayPreference: hadDatePreference };
    evaluation.time = {
      ok: timeOk,
      slot: slotTime,
      usedFlexibility: usedTimeFlex,
      hadTimePreference,
    };
    return evaluation;
  }

  let rank: MatchRank;
  if (!usedAlternative && timeMatchesPreference) {
    rank = "best";
  } else if (usedAlternative && usedTimeFlex) {
    rank = "possible";
  } else if (usedAlternative || usedTimeFlex) {
    rank = "good";
  } else {
    rank = "best";
  }

  if (!hadTimePreference && !usedTimeFlex) {
    if (!usedAlternative) rank = "best";
    else rank = "good";
  }

  const rankScore =
    rank === "best" ? 95 : rank === "good" ? 75 : rank === "possible" ? 55 : 0;
  const priority = candidate.priority ?? 5;
  const score = Math.min(100, rankScore + priority);

  const evaluation: MatchEvaluation = {
    candidateId: candidate.id,
    patientRef: candidate.patientRef,
    rank,
    score,
    explanation: "",
    appointmentTypeOk,
    location: { ok: true, usedAlternative, matchedLocation },
    date: { ok: true, weekday, hadDayPreference: hadDatePreference },
    time: {
      ok: true,
      slot: slotTime,
      usedFlexibility: usedTimeFlex,
      hadTimePreference,
    },
    failureReasons: [],
    invalidData: [],
  };
  evaluation.explanation = buildMatchExplanation(evaluation);
  return evaluation;
}

export function rankMatchesForSlot(
  slotInput: CancelledSlotMatchInput,
  candidates: WaitingListMatchCandidate[],
): MatchEvaluation[] {
  const slotErrors = validateCancelledSlot(slotInput);
  if (slotErrors.length > 0) {
    return candidates.map((candidate) =>
      evaluateMatch(
        slotInput,
        candidate,
      ),
    );
  }

  const evaluations = candidates.map((candidate) =>
    evaluateMatch(slotInput, candidate),
  );

  return evaluations
    .filter((e) => e.rank !== "no_match")
    .sort((a, b) => {
      const byRank = MATCH_RANK_ORDER[b.rank] - MATCH_RANK_ORDER[a.rank];
      if (byRank !== 0) return byRank;
      if (b.score !== a.score) return b.score - a.score;
      return a.patientRef.localeCompare(b.patientRef);
    })
    .concat(
      evaluations
        .filter((e) => e.rank === "no_match")
        .sort((a, b) => a.patientRef.localeCompare(b.patientRef)),
    );
}

export function rankAllSlots(
  slots: CancelledSlotMatchInput[],
  candidates: WaitingListMatchCandidate[],
): Map<string, MatchEvaluation[]> {
  const result = new Map<string, MatchEvaluation[]>();
  for (const slot of slots) {
    result.set(slot.id, rankMatchesForSlot(slot, candidates));
  }
  return result;
}