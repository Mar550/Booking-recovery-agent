import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  assertCancelledSlotsCsv,
  assertWaitingListCsv,
  validateRequiredMapping,
} from "./csvImportGuards";

describe("csvImportGuards", () => {
  it("rejects cancellations file on waiting-list path", () => {
    const msg = assertWaitingListCsv(["bookingId", "date", "time", "location"]);
    assert.ok(msg?.includes("cancellations"));
  });

  it("accepts valid waiting-list headers", () => {
    assert.equal(
      assertWaitingListCsv(["patientRef", "preferredLocation"]),
      null,
    );
  });

  it("rejects waiting-list file on cancellations path", () => {
    const msg = assertCancelledSlotsCsv(["patientRef", "preferredLocation"]);
    assert.ok(msg?.includes("waiting-list"));
  });

  it("requires bookingId, date, and time for cancellations", () => {
    assert.ok(assertCancelledSlotsCsv(["bookingId", "location"])?.includes("date"));
  });

  it("validates required mapping fields", () => {
    const err = validateRequiredMapping(
      { patientRef: "col1", preferredLocation: "" },
      ["patientRef", "preferredLocation"] as const,
    );
    assert.ok(err?.includes("preferredLocation"));
  });
});