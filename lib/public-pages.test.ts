import { test } from "node:test";
import assert from "node:assert/strict";
import { isOpen, takePartLinks, NEW_PUBLIC_PAGES, NEW_PAGE_HREF, NEW_PAGE_LABEL } from "./public-pages.ts";

test("a new page opens only when switched on", () => {
  assert.equal(isOpen("blogs", ["home", "blogs"]), true);
  assert.equal(isOpen("results", ["home"]), false);
});

test("Take part lists only the pages that are on, in order", () => {
  assert.deepEqual(takePartLinks(["home", "results", "streaks", "swag", "challenges"]).map((l) => l.href), ["/challenges", "/rewards"]);
  assert.deepEqual(takePartLinks(["home"]), []);
});

test("every new page has an address", () => {
  for (const p of NEW_PUBLIC_PAGES) assert.match(NEW_PAGE_HREF[p], /^\/[a-z]+$/);
});

test("Streaks, results and swag are sections of the Rewards Hub (slug results), not pages of their own", () => {
  for (const old of ["swag", "streaks"]) assert.equal((NEW_PUBLIC_PAGES as readonly string[]).includes(old), false);
  assert.equal(NEW_PAGE_HREF.results, "/rewards");
  assert.equal(NEW_PAGE_LABEL.results, "Rewards Hub");
});
