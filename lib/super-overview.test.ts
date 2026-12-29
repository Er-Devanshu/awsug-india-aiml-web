import { test } from "node:test";
import assert from "node:assert/strict";
import { pageGroup, pageState, PAGE_STATE_TEXT, parseOverview, setUpNext, switchEffect, weekLabel } from "./super-overview.ts";

const raw = () => ({
  members: { total: 40, unfinished: 3, joined_last_7_days: 2, joined_last_30_days: 9, active_last_7_days: 12 },
  joined_by_week: [{ week_starts_on: "2026-12-14", members: 2 }, { week_starts_on: "2026-12-07", members: 1 }],
  team: [
    { id: "u1", name: "Asha Rao", username: "asha", role: "super_admin", has_authenticator: true, last_active_at: "2026-12-26T10:00:00Z" },
    { id: "u2", name: "Ravi Kumar", username: null, role: "leader", has_authenticator: false, last_active_at: null },
  ],
  pages: [
    { slug: "home", label: "Home", is_visible: true, is_ready: true, always_on: true, updated_at: null, has_content: null },
    { slug: "blogs", label: "Blogs", is_visible: false, is_ready: true, always_on: false, updated_at: "2026-12-20T10:00:00Z", has_content: true,
      request: { visible: true, at: "2026-12-26T09:00:00Z", note: "An old reply field the app now ignores.", by: "Ravi Kumar" } },
    { slug: "learnings", label: "Learnings", is_visible: true, is_ready: true, always_on: false, updated_at: null, has_content: false },
  ],
  content: { announcements: { published: 4, drafts: 1 }, learnings: { published: 0, drafts: 0 } },
});

test("parseOverview reads a good reply", () => {
  const o = parseOverview(raw())!;
  assert.equal(o.members.total, 40);
  assert.equal(o.members.active7, 12);
  assert.deepEqual(o.joinedByWeek.map((w) => w.weekStartsOn), ["2026-12-07", "2026-12-14"]);
  assert.equal(o.team[1].hasAuthenticator, false);
  assert.equal("request" in o.pages[1], false, "a request field in the reply is ignored");
  assert.equal(o.pages[0].hasContent, null);
});

test("parseOverview never throws and gives null on a bad frame", () => {
  for (const bad of [null, undefined, 3, "x", [], {}, { ...raw(), members: null }, { ...raw(), pages: "no" },
    { ...raw(), members: { ...raw().members, total: -1 } }, { ...raw(), content: { announcements: { published: 1 } } }]) {
    assert.equal(parseOverview(bad), null);
  }
});

test("parseOverview drops odd rows", () => {
  const r = raw() as Record<string, unknown>;
  (r.pages as unknown[]).push({ slug: "Bad Slug!" }, 5, { slug: "ranking", label: "Ranking", is_visible: true, is_ready: true });
  (r.team as unknown[]).push({ id: "u3", role: "owner" });
  const o = parseOverview(r)!;
  assert.equal(o.pages.length, 4);
  assert.equal(o.pages[3].slug, "ranking");
  assert.equal(o.team.length, 2);
});

test("pageState and its words", () => {
  const base = { isVisible: true, isReady: true, alwaysOn: false, hasContent: true as boolean | null };
  assert.equal(pageState({ ...base, alwaysOn: true, isVisible: false }), "live");
  assert.equal(pageState({ ...base, isReady: false }), "not_built");
  assert.equal(pageState({ ...base, isVisible: false }), "off");
  assert.equal(pageState({ ...base, hasContent: false }), "empty");
  assert.equal(pageState({ ...base, hasContent: null }), "live");
  assert.equal(PAGE_STATE_TEXT.empty, "On but empty, so members can't see it");
  assert.equal(PAGE_STATE_TEXT.not_built, "Not built yet");
});

test("pageGroup: website pages from PAGE_HREF, everything else in the member area", () => {
  assert.equal(pageGroup("about"), "website");
  assert.equal(pageGroup("ranking"), "member");
  assert.equal(pageGroup("something-new"), "member");
  assert.equal(pageGroup("constructor"), "member");
});

test("switchEffect says what people will see", () => {
  assert.equal(switchEffect({ slug: "about", label: "About", hasContent: null }, true), "Visitors will see About in the menu.");
  assert.equal(switchEffect({ slug: "ranking", label: "Ranking", hasContent: true }, false), "Members will no longer see Ranking.");
  assert.equal(switchEffect({ slug: "blogs", label: "Blogs", hasContent: true }, true), "Members will see Blogs in their menu.");
  assert.match(switchEffect({ slug: "learnings", label: "Learnings", hasContent: false }, true), /once something is published/);
});

test("setUpNext lists only real gaps", () => {
  const o = parseOverview(raw())!;
  const items = setUpNext(o);
  assert.deepEqual(items.map((i) => i.key), ["auth-u2", "empty-learnings", "ann-drafts"]);
  assert.match(items[0].text, /Ravi Kumar/);
  assert.equal(items[2].text, "1 announcement draft is not published yet.");
  const clean = setUpNext({ team: [], pages: [], content: { announcements: { published: 1, drafts: 0 }, learnings: { published: 1, drafts: 0 } } });
  assert.deepEqual(clean, []);
});

test("weekLabel", () => {
  assert.equal(weekLabel("2026-12-07"), "7 Dec");
  assert.equal(weekLabel("2026-09-28T00:00:00Z"), "28 Sept");
  assert.equal(weekLabel("nope"), "");
});
