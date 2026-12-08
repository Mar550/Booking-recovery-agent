import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isCancelledSlotsCsv, isWaitingListCsv } from "./csvDetect";

describe("csvDetect", () => {
  it("detects cancellations CSV", () => {
    assert.equal(
      isCancelledSlotsCsv(["bookingId", "date", "time", "location"]),
      true,
    );
    assert.equal(isCancelledSlotsCsv(["patientRef", "preferredLocation"]), false);
  });

  it("detects waiting-list CSV", () => {
    assert.equal(isWaitingListCsv(["patientRef", "appointmentType"]), true);
    assert.equal(isWaitingListCsv(["bookingId", "date"]), false);
  });
});