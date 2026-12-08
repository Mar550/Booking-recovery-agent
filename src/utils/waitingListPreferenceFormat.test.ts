import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  normalizeClockTimeInput,
  parseFormPreferredClockTimes,
  parseFormPreferredDates,
} from "./waitingListPreferenceFormat";

describe("waitingListPreferenceFormat form parsing", () => {
  it("accepts HH:mm:ss from time inputs", () => {
    assert.equal(normalizeClockTimeInput("09:30:00"), "09:30");
    const parsed = parseFormPreferredClockTimes(["09:30:00"]);
    assert.deepEqual(parsed.times, ["09:30"]);
  });

  it("persists a single preferred date", () => {
    const parsed = parseFormPreferredDates(["2026-12-15"]);
    assert.deepEqual(parsed.dates, ["2026-12-15"]);
  });
});