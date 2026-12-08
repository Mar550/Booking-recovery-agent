import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { hasRole } from "./roles";
import type { SessionUser } from "@/types/auth";

const user = (role: SessionUser["role"]): SessionUser => ({
  userId: "u1",
  clinicId: "c1",
  clinicSlug: "demo",
  clinicName: "Demo",
  email: "a@b.com",
  displayName: "Test",
  role,
});

describe("hasRole", () => {
  it("allows listed roles", () => {
    assert.equal(hasRole(user("staff"), ["admin", "staff"]), true);
    assert.equal(hasRole(user("clinician"), ["admin", "staff"]), false);
  });
});