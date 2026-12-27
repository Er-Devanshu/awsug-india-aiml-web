import { test } from "node:test";
import assert from "node:assert/strict";
import {
  announcementLinkOk, checkAnnouncement, checkLearning, learningUrlOk, memberNav, parseSections, sectionStatus,
  sortAnnouncements, openSlugs, isOpen, type Announcement, type Section,
} from "./content.ts";

test("announcement links: https or an internal /path only", () => {
  for (const ok of ["", "  ", "https://aws.amazon.com/", "https://example.com/a?b=1#c", "/events", "/dashboard/learnings?x=1", "/"]) assert.equal(announcementLinkOk(ok), true, ok);
  for (const bad of ["http://example.com", "//evil.com", "//evil.com/path", "javascript:alert(1)", "JavaScript:alert(1)", "data:text/html,hi", "ftp://x.com", "example.com", "/path with space", "/<script>"]) assert.equal(announcementLinkOk(bad), false, bad);
});

test("learning links: https on the allowed AWS hosts only", () => {
  for (const ok of ["https://builder.aws.com/learn", "https://skillbuilder.aws/", "https://explore.skillbuilder.aws/learn/course/123", "https://aws.amazon.com/training/", "https://docs.aws.amazon.com/sagemaker/", "https://AWS.amazon.com/x"]) assert.equal(learningUrlOk(ok), true, ok);
  for (const bad of ["http://aws.amazon.com/", "https://builder.aws.com.evil.com/", "https://evil.com/builder.aws.com", "https://aws.amazon.com.evil.com", "https://notaws.amazon.com.example/", "https://evilaws.amazon.com/", "javascript:alert(1)", "", "aws.amazon.com", "https://user@evil.com"]) assert.equal(learningUrlOk(bad), false, bad);
});

test("checkAnnouncement: title 3–120, body 1–2000, link rules", () => {
  assert.deepEqual(checkAnnouncement({ title: "Meetup on Saturday", body: "Join us.", link: "" }), {});
  assert.deepEqual(checkAnnouncement({ title: "abc", body: "x".repeat(2000), link: "/events" }), {});
  assert.deepEqual(checkAnnouncement({ title: "t".repeat(120), body: "x", link: "https://aws.amazon.com" }), {});
  const e = checkAnnouncement({ title: "  ab  ", body: "   ", link: "http://x.com" });
  assert.ok(e.title && e.body && e.link);
  assert.ok(checkAnnouncement({ title: "t".repeat(121), body: "ok", link: "" }).title);
  assert.ok(checkAnnouncement({ title: "Fine title", body: "x".repeat(2001), link: "" }).body);
  assert.ok(checkAnnouncement({ title: "Fine title", body: "ok", link: "//evil.com" }).link);
});

test("checkLearning: title, allowed url, optional level", () => {
  assert.deepEqual(checkLearning({ title: "Intro to Bedrock", url: "https://skillbuilder.aws/x", level: "" }), {});
  assert.deepEqual(checkLearning({ title: "Intro to Bedrock", url: "https://skillbuilder.aws/x", level: "advanced" }), {});
  const e = checkLearning({ title: "ab", url: "https://builder.aws.com.evil.com/", level: "expert" });
  assert.ok(e.title && e.url && e.level);
  assert.match(e.url!, /builder\.aws\.com/);
  assert.ok(checkLearning({ title: "t".repeat(161), url: "https://aws.amazon.com/", level: "" }).title);
});

const ann = (id: string, o: Partial<Announcement>): Announcement => ({
  id, title: id, body: "b", link: null, is_pinned: false, is_published: true, published_at: null, created_at: "2026-01-01T00:00:00Z", ...o,
});

test("sortAnnouncements: pinned first, then newest (published_at, else created_at); input untouched", () => {
  const input = [
    ann("old", { published_at: "2026-01-02T00:00:00Z" }),
    ann("new", { published_at: "2026-03-01T00:00:00Z" }),
    ann("pinnedOld", { is_pinned: true, published_at: "2025-12-01T00:00:00Z" }),
    ann("draft", { is_published: false, created_at: "2026-02-01T00:00:00Z" }),
    ann("pinnedNew", { is_pinned: true, published_at: "2026-02-15T00:00:00Z" }),
  ];
  const before = input.map((a) => a.id);
  assert.deepEqual(sortAnnouncements(input).map((a) => a.id), ["pinnedNew", "pinnedOld", "new", "draft", "old"]);
  assert.deepEqual(input.map((a) => a.id), before);
});

const sec = (slug: string, o: Partial<Section> = {}): Section => ({ slug, label: slug, is_open: false, is_switched_on: false, has_content: false, is_ready: true, ...o });

test("parseSections: keeps good rows, drops odd ones, booleans strict", () => {
  assert.deepEqual(parseSections(null), []);
  assert.deepEqual(parseSections({ slug: "ranking" }), []);
  const rows = parseSections([
    { slug: "announcements", label: "Announcements", is_open: true, is_switched_on: true, has_content: true, is_ready: true },
    { slug: "ranking", is_open: "true", is_switched_on: 1 },
    { slug: "Bad Slug", label: "x" },
    { slug: 5 },
    null,
    "quizzes",
  ]);
  assert.deepEqual(rows, [
    { slug: "announcements", label: "Announcements", is_open: true, is_switched_on: true, has_content: true, is_ready: true },
    { slug: "ranking", label: "ranking", is_open: false, is_switched_on: false, has_content: false, is_ready: false },
  ]);
});

test("sectionStatus: the four states", () => {
  assert.equal(sectionStatus(sec("quizzes", { is_ready: false, is_switched_on: true, has_content: true })), "Not built yet");
  assert.equal(sectionStatus(sec("learnings", { is_switched_on: false, has_content: true })), "Off");
  assert.equal(sectionStatus(sec("learnings", { is_switched_on: true, has_content: false })), "On, but hidden until something is published");
  assert.equal(sectionStatus(sec("learnings", { is_switched_on: true, has_content: true, is_open: true })), "Members can see this");
});

test("memberNav: Dashboard plus only the open sections, in menu order", () => {
  assert.deepEqual(memberNav([]).map((p) => p.key), ["dashboard"]);
  assert.deepEqual(memberNav(["ranking", "announcements"]).map((p) => p.key), ["dashboard", "announcements", "ranking"]);
  assert.deepEqual(memberNav(["quizzes", "unknown"]).map((p) => p.key), ["dashboard", "quizzes"]);
  assert.ok(memberNav(["learnings"]).every((p) => !("onTheWay" in p)));
  const sections = [sec("announcements", { is_open: true }), sec("learnings", { is_switched_on: true }), sec("ranking", { is_open: true })];
  assert.deepEqual(openSlugs(sections), ["announcements", "ranking"]);
  assert.equal(isOpen(sections, "learnings"), false);
  assert.equal(isOpen(sections, "ranking"), true);
  assert.deepEqual(memberNav(openSlugs(sections)).map((p) => p.href), ["/dashboard", "/dashboard/announcements", "/dashboard/ranking"]);
});
