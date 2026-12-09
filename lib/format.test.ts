import { test } from "node:test";
import assert from "node:assert/strict";
import { formatKpi } from "./format.ts";

test("members round down to 100 and show compact with +", () => {
  assert.equal(formatKpi(3092, "members").text, "3K+");
  assert.equal(formatKpi(3092, "members").value, 3000);
  assert.equal(formatKpi(3150, "members").text, "3.1K+");
  assert.equal(formatKpi(12480, "members").text, "12.4K+");
  assert.equal(formatKpi(1_250_000, "members").text, "1.2M+");
  assert.equal(formatKpi(999, "members").text, "900+");
  assert.equal(formatKpi(3000, "members").text, "3K+");
});

test("RSVPs round up to 50 and show compact, no +", () => {
  assert.equal(formatKpi(1059, "rsvps").text, "1.1K");
  assert.equal(formatKpi(1059, "rsvps").value, 1100);
  assert.equal(formatKpi(1101, "rsvps").text, "1.15K");
  assert.equal(formatKpi(1150, "rsvps").text, "1.15K");
  assert.equal(formatKpi(2000, "rsvps").text, "2K");
  assert.equal(formatKpi(1_234_567, "rsvps").text, "1.23M");
  assert.equal(formatKpi(12, "rsvps").text, "50");
});

test("exact values stay as they are", () => {
  assert.equal(formatKpi(9, "exact").text, "9");
  assert.equal(formatKpi(4.6, "exact", 1).text, "4.6");
  assert.equal(formatKpi(4.6, "exact", 1).value, 4.6);
});
