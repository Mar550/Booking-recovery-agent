import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { Types } from "mongoose";
import { assertSameClinic } from "./clinicScope";

describe("assertSameClinic", () => {
  it("allows matching clinic ids", () => {
    const id = new Types.ObjectId();
    assert.doesNotThrow(() =>
      assertSameClinic({ clinicId: id }, id.toString()),
    );
  });

  it("blocks cross-clinic access", () => {
    assert.throws(
      () =>
        assertSameClinic(
          { clinicId: new Types.ObjectId() },
          new Types.ObjectId().toString(),
        ),
      /Cross-clinic/,
    );
  });
});