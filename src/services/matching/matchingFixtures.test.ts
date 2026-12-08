import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { evaluateMatch, rankMatchesForSlot } from "./matchingEngine";
import type {
  CancelledSlotMatchInput,
  WaitingListMatchCandidate,
} from "./types";

/**
 * Golden scenarios for clinic training / regression — mirror synthetic pilot data.
 * Documented in docs/MVP_LAUNCH.md.
 */
const slotMainThuMorning: CancelledSlotMatchInput = {
  id: "fixture-slot-1",
  bookingId: "BK-FIX-1",
  location: "location-1",
  slotStartIso: "2026-12-03T09:30:00.000Z",
  appointmentType: "appointment-1",
};

const patExact: WaitingListMatchCandidate = {
  id: "fixture-p1",
  patientRef: "PAT-GOLD-1",
  appointmentType: "appointment-1",
  preferredLocation: "location-1",
  alternativeLocations: [],
  anyLocation: false,
  preferredDates: ["2026-12-03"],
  preferredClockTimes: ["09:30"],
  preferredDays: [],
  preferredTimes: [],
  flexibleTimes: false,
  priority: 10,
};

const patAltLocation: WaitingListMatchCandidate = {
  ...patExact,
  id: "fixture-p2",
  patientRef: "PAT-GOLD-2",
  preferredLocation: "location-2",
  alternativeLocations: ["location-1"],
  priority: 5,
};

const patWrongType: WaitingListMatchCandidate = {
  ...patExact,
  id: "fixture-p3",
  patientRef: "PAT-GOLD-3",
  appointmentType: "appointment-2",
};

describe("matching golden fixtures", () => {
  it("ranks exact patient as best", () => {
    const result = evaluateMatch(slotMainThuMorning, patExact);
    assert.equal(result.rank, "best");
  });

  it("ranks alternative-location patient as good", () => {
    const result = evaluateMatch(slotMainThuMorning, patAltLocation);
    assert.equal(result.rank, "good");
  });

  it("excludes wrong appointment type", () => {
    const result = evaluateMatch(slotMainThuMorning, patWrongType);
    assert.equal(result.rank, "no_match");
  });

  it("orders best before good for the same slot", () => {
    const ranked = rankMatchesForSlot(slotMainThuMorning, [
      patWrongType,
      patAltLocation,
      patExact,
    ]);
    assert.equal(ranked[0].patientRef, "PAT-GOLD-1");
    assert.equal(ranked[0].rank, "best");
    assert.equal(ranked[1].rank, "good");
    assert.equal(ranked.at(-1)?.rank, "no_match");
  });
});