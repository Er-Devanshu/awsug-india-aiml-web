import { test } from "node:test";
import assert from "node:assert/strict";
import { formatKpi } from "./format.ts";

test("members and RSVPs round down to 100 with +, or up when within 5 of the next hundred", () => {
  for (const kind of ["members", "rsvps"] as const) {
    assert.deepEqual(formatKpi(3110, kind), { value: 3100, text: "3.1K+", full: "3,100+" });
    assert.deepEqual(formatKpi(1098, kind), { value: 1100, text: "1.1K+", full: "1,100+" });
    assert.deepEqual(formatKpi(1059, kind), { value: 1000, text: "1K+", full: "1,000+" });
    assert.equal(formatKpi(12480, kind).text, "12.4K+");
    assert.equal(formatKpi(1_250_000, kind).text, "1.2M+");
    assert.equal(formatKpi(1_250_050, kind).full, "1,250,000+");
    assert.deepEqual(formatKpi(994, kind), { value: 900, text: "900+", full: "900+" });
    assert.deepEqual(formatKpi(999, kind), { value: 1000, text: "1K+", full: "1,000+" });
    assert.deepEqual(formatKpi(3194, kind), { value: 3100, text: "3.1K+", full: "3,100+" });
    assert.deepEqual(formatKpi(3195, kind), { value: 3200, text: "3.2K+", full: "3,200+" });
    assert.deepEqual(formatKpi(3199, kind), { value: 3200, text: "3.2K+", full: "3,200+" });
    assert.deepEqual(formatKpi(3200, kind), { value: 3200, text: "3.2K+", full: "3,200+" });
  }
});

test("exact values are shown as is", () => {
  assert.equal(formatKpi(11, "exact").text, "11");
  assert.equal(formatKpi(4.6, "exact", 1).text, "4.6");
  assert.equal(formatKpi(4.6, "exact", 1).full, "4.6");
  assert.equal(formatKpi(4.6, "exact", 1).value, 4.6);
});
