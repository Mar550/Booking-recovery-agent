import type { MatchEvaluation, MatchRank } from "./types";

/** Short label for staff dashboard (Step 7). */
export function buildShortMatchReason(evaluation: MatchEvaluation): string {
  if (evaluation.rank === "no_match") {
    return evaluation.failureReasons[0] ?? "Does not meet requirements";
  }
  if (evaluation.rank === "best") {
    return "Preferred location and time";
  }
  if (evaluation.rank === "possible") {
    return "Flexible on location and time";
  }
  if (evaluation.location.usedAlternative && !evaluation.time.usedFlexibility) {
    return "Flexible on location";
  }
  if (evaluation.time.usedFlexibility && !evaluation.location.usedAlternative) {
    return "Flexible on time";
  }
  return "One preference requires flexibility";
}

export function formatMatchRankLabel(rank: MatchRank): string {
  if (rank === "no_match") return "No match";
  return rank.charAt(0).toUpperCase() + rank.slice(1);
}

const RANK_LABEL: Record<MatchRank, string> = {
  best: "Best match",
  good: "Good match",
  possible: "Possible match",
  no_match: "No match",
};

export function buildMatchExplanation(evaluation: MatchEvaluation): string {
  const parts: string[] = [RANK_LABEL[evaluation.rank]];

  if (evaluation.invalidData.length > 0) {
    parts.push(`Invalid data: ${evaluation.invalidData.join("; ")}`);
    return parts.join(". ");
  }

  if (!evaluation.appointmentTypeOk) {
    parts.push("Appointment type does not match.");
    return parts.join(". ");
  }

  if (!evaluation.location.ok) {
    parts.push("Patient does not accept this location.");
  } else if (evaluation.location.usedAlternative) {
    parts.push(`Location accepted via alternative (${evaluation.location.matchedLocation}).`);
  } else {
    parts.push("Preferred location matches.");
  }

  if (!evaluation.date.ok) {
    parts.push(`Not available on ${evaluation.date.weekday}.`);
  } else if (evaluation.date.hadDayPreference) {
    parts.push(`Available on ${evaluation.date.weekday}.`);
  }

  if (!evaluation.time.ok) {
    parts.push(`Does not accept ${evaluation.time.slot} without suitable time flexibility.`);
  } else if (evaluation.time.usedFlexibility) {
    parts.push(`Time ${evaluation.time.slot} accepted using time flexibility.`);
  } else if (evaluation.time.hadTimePreference) {
    parts.push(`Preferred time (${evaluation.time.slot}) matches.`);
  } else {
    parts.push(`Time ${evaluation.time.slot} accepted (no time preference listed).`);
  }

  if (evaluation.rank === "best") {
    parts.push("Preferred location and preferred time.");
  } else if (evaluation.rank === "good") {
    parts.push("One preference uses flexibility (location or time).");
  } else if (evaluation.rank === "possible") {
    parts.push("Both location and time rely on flexibility.");
  }

  return parts.join(" ");
}