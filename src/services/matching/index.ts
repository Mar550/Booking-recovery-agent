export {
  evaluateMatch,
  rankAllSlots,
  rankMatchesForSlot,
  validateCancelledSlot,
  validateCandidate,
} from "./matchingEngine";
export {
  buildMatchExplanation,
  buildShortMatchReason,
  formatMatchRankLabel,
} from "./explanations";
export type {
  CancelledSlotMatchInput,
  MatchEvaluation,
  MatchRank,
  WaitingListMatchCandidate,
} from "./types";
export { MATCH_ALGORITHM_VERSION, MATCH_RANK_ORDER } from "./types";