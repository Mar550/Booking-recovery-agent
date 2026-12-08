import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  isActiveWaitingListStatus,
  isOpenCancelledSlotStatus,
  isRecoverableWaitingListStatus,
} from "./recoveryGuards";

describe("recoveryGuards", () => {
  it("knows open cancelled slot statuses", () => {
    assert.equal(isOpenCancelledSlotStatus("cancelled"), true);
    assert.equal(isOpenCancelledSlotStatus("offered"), true);
    assert.equal(isOpenCancelledSlotStatus("recovered"), false);
  });

  it("knows active waiting-list statuses", () => {
    assert.equal(isActiveWaitingListStatus("waiting"), true);
    assert.equal(isActiveWaitingListStatus("booked"), true);
    assert.equal(isActiveWaitingListStatus("expired"), false);
  });

  it("limits recoverable waiting-list statuses", () => {
    assert.equal(isRecoverableWaitingListStatus("waiting"), true);
    assert.equal(isRecoverableWaitingListStatus("booked"), false);
  });
});