import type {
  PreferredTimeSlot,
  PreferredWeekday,
} from "@/models/constants";

export const MATCH_ALGORITHM_VERSION = "matching-v1";

export type MatchRank = "best" | "good" | "possible" | "no_match";

export const MATCH_RANK_ORDER: Record<MatchRank, number> = {
  best: 4,
  good: 3,
  possible: 2,
  no_match: 1,
};

export type CancelledSlotMatchInput = {
  id: string;
  bookingId?: string;
  location: string;
  /** ISO-8601 datetime for the cancelled slot start. */
  slotStartIso: string;
  appointmentType: string;
};

export type WaitingListMatchCandidate = {
  id: string;
  patientRef: string;
  appointmentType: string;
  preferredLocation: string;
  alternativeLocations: string[];
  anyLocation: boolean;
  preferredDates: string[];
  preferredClockTimes: string[];
  preferredDays: PreferredWeekday[];
  preferredTimes: PreferredTimeSlot[];
  flexibleTimes: boolean;
  /** Higher = sort earlier within the same rank (default 5). */
  priority?: number;
};

export type MatchLocationResult = {
  ok: boolean;
  usedAlternative: boolean;
  matchedLocation?: string;
};

export type MatchDateResult = {
  ok: boolean;
  weekday: PreferredWeekday;
  hadDayPreference: boolean;
};

export type MatchTimeResult = {
  ok: boolean;
  slot: PreferredTimeSlot;
  usedFlexibility: boolean;
  hadTimePreference: boolean;
};

export type MatchEvaluation = {
  candidateId: string;
  patientRef: string;
  rank: MatchRank;
  /** 0–100 sortable score (higher is better). */
  score: number;
  explanation: string;
  appointmentTypeOk: boolean;
  location: MatchLocationResult;
  date: MatchDateResult;
  time: MatchTimeResult;
  /** Human-readable blockers when rank is `no_match`. */
  failureReasons: string[];
  invalidData: string[];
};