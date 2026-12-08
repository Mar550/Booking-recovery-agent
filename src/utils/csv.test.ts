import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { parseCsv } from "./csv";

const fixtures = path.join(process.cwd(), "test-data", "csv");

describe("parseCsv", () => {
  it("parses quoted fields with commas and escaped quotes", () => {
    const text = `a,b\n"hello, world","say ""hi"""`;
    const { headers, rows } = parseCsv(text);
    assert.deepEqual(headers, ["a", "b"]);
    assert.equal(rows[0].a, "hello, world");
    assert.equal(rows[0].b, 'say "hi"');
  });

  it("skips blank lines", () => {
    const text = "x\n\ny\n\n";
    const { rows } = parseCsv(text);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].x, "y");
  });

  it("returns empty for empty file", () => {
    const { headers, rows } = parseCsv("   ");
    assert.deepEqual(headers, []);
    assert.deepEqual(rows, []);
  });

  it("parses public waiting-list sample", () => {
    const text = readFileSync(
      path.join(process.cwd(), "public", "waiting-list-sample.csv"),
      "utf8",
    );
    const { headers, rows } = parseCsv(text);
    assert.ok(headers.includes("patientRef"));
    assert.equal(rows.length, 3);
    assert.equal(rows[0].patientRef, "PAT-1001");
  });

  it("parses invalid fixture with missing required cells", () => {
    const text = readFileSync(path.join(fixtures, "waiting-list-missing.csv"), "utf8");
    const { rows } = parseCsv(text);
    assert.equal(rows.length, 2);
    assert.equal(rows[0].patientRef, "");
  });
});