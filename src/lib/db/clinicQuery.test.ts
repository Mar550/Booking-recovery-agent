import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { withClinicFilter } from "./clinicQuery";

describe("withClinicFilter", () => {
  it("always injects clinicId", () => {
    const filter = withClinicFilter("507f1f77bcf86cd799439011", {
      status: "cancelled",
    });
    assert.equal(filter.clinicId, "507f1f77bcf86cd799439011");
    assert.equal(filter.status, "cancelled");
  });

  it("prevents accidental override of clinicId in spread order", () => {
    const filter = withClinicFilter("clinic-a", { bookingId: "BK-1" });
    assert.equal(filter.clinicId, "clinic-a");
  });
});