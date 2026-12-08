import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  evaluateMatch,
  rankMatchesForSlot,
  validateCancelledSlot,
} from "./matchingEngine";
import type {
  CancelledSlotMatchInput,
  WaitingListMatchCandidate,
} from "./types";

const slot: CancelledSlotMatchInput = {
  id: "slot-1",
  bookingId: "BK-1",
  location: "location-1",
  slotStartIso: "2026-12-10T09:30:00.000Z",
  appointmentType: "appointment-1",
};

function candidate(
  overrides: Partial<WaitingListMatchCandidate> = {},
): WaitingListMatchCandidate {
  return {
    id: "cand-1",
    patientRef: "PAT-1",
    appointmentType: "appointment-1",
    preferredLocation: "location-1",
    alternativeLocations: [],
    preferredDates: [],
    preferredClockTimes: [],
    preferredDays: ["thu"],
    preferredTimes: ["morning"],
    flexibleTimes: false,
    anyLocation: false,
    priority: 5,
    ...overrides,
  };
}

describe("validateCancelledSlot", () => {
  it("rejects invalid ISO datetime", () => {
    const errors = validateCancelledSlot({
      ...slot,
      slotStartIso: "not-a-date",
    });
    assert.ok(errors.some((e) => e.includes("slotStartIso")));
  });
});

describe("evaluateMatch", () => {
  it("returns best when location and time match exactly", () => {
    const result = evaluateMatch(slot, candidate());
    assert.equal(result.rank, "best");
    assert.equal(result.location.usedAlternative, false);
    assert.equal(result.time.usedFlexibility, false);
    assert.ok(result.explanation.includes("Best match"));
  });

  it("returns good when alternative location is used", () => {
    const result = evaluateMatch(
      slot,
      candidate({
        preferredLocation: "location-2",
        alternativeLocations: ["location-1"],
      }),
    );
    assert.equal(result.rank, "good");
    assert.equal(result.location.usedAlternative, true);
  });

  it("returns good when time needs flexibility", () => {
    const result = evaluateMatch(
      {
        ...slot,
        slotStartIso: "2026-12-10T14:00:00.000Z",
      },
      candidate({ flexibleTimes: true, preferredTimes: ["morning"] }),
    );
    assert.equal(result.rank, "good");
    assert.equal(result.time.usedFlexibility, true);
  });

  it("returns possible when both location and time use flexibility", () => {
    const result = evaluateMatch(
      {
        ...slot,
        slotStartIso: "2026-12-10T16:00:00.000Z",
      },
      candidate({
        preferredLocation: "location-5",
        alternativeLocations: ["location-1"],
        flexibleTimes: true,
        preferredTimes: ["morning"],
      }),
    );
    assert.equal(result.rank, "possible");
  });

  it("returns no_match when appointment type differs", () => {
    const result = evaluateMatch(
      slot,
      candidate({ appointmentType: "appointment-2" }),
    );
    assert.equal(result.rank, "no_match");
    assert.ok(result.failureReasons.length > 0);
  });

  it("returns no_match when location is not accepted", () => {
    const result = evaluateMatch(
      slot,
      candidate({
        preferredLocation: "location-5",
        alternativeLocations: [],
      }),
    );
    assert.equal(result.rank, "no_match");
  });

  it("returns no_match when weekday is not available", () => {
    const result = evaluateMatch(
      slot,
      candidate({ preferredDays: ["mon"] }),
    );
    assert.equal(result.rank, "no_match");
  });

  it("returns no_match when time fails without flexibility", () => {
    const result = evaluateMatch(
      { ...slot, slotStartIso: "2026-12-10T18:00:00.000Z" },
      candidate({ preferredTimes: ["morning"], flexibleTimes: false }),
    );
    assert.equal(result.rank, "no_match");
  });

  it("accepts any time when preferredTimes is empty", () => {
    const result = evaluateMatch(
      { ...slot, slotStartIso: "2026-12-10T18:00:00.000Z" },
      candidate({ preferredTimes: [], flexibleTimes: false }),
    );
    assert.notEqual(result.rank, "no_match");
  });
});

describe("rankMatchesForSlot", () => {
  it("orders best before good with no_match last", () => {
    const ranked = rankMatchesForSlot(slot, [
      candidate({ id: "a", patientRef: "A", appointmentType: "appointment-9" }),
      candidate({
        id: "b",
        patientRef: "B",
        preferredLocation: "location-2",
        alternativeLocations: ["location-1"],
      }),
      candidate({ id: "c", patientRef: "C" }),
    ]);
    const viable = ranked.filter((r) => r.rank !== "no_match");
    assert.equal(viable[0].patientRef, "C");
    assert.equal(viable[0].rank, "best");
    assert.equal(viable[1].rank, "good");
    assert.equal(ranked.at(-1)?.rank, "no_match");
  });
});