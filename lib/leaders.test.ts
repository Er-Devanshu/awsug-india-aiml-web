import { test } from "node:test";
import assert from "node:assert/strict";
import {
  describeActivity, errorHasCode, isRemoveReason, likePattern, listHref, memberSearchFilter, pageInfo, parseMemberQuery,
  roleChangeBlocked, showingText, type Activity, assignableRoles, canLead, isTeam,
} from "./leaders.ts";

const act = (over: Partial<Activity>): Activity =>
  ({ id: 1, at: "2027-01-01T10:00:00Z", actorId: "u-lead", action: "x", targetType: null, targetId: null, details: null, ...over });
const names = { "u-lead": "Asha Rao", "u-ravi": "Ravi Kumar" };

test("roles: the last Community Leader can't step down; same role is refused", () => {
  assert.match(roleChangeBlocked("admin", "admin", "leader", 1)!, /already/);
  assert.equal(roleChangeBlocked("member", "admin", "leader", 1), null);
  assert.equal(roleChangeBlocked("admin", "member", "leader", 1), null);
  // Community Leaders can't touch Community Leader or Super admin, either way.
  assert.match(roleChangeBlocked("member", "leader", "leader", 1)!, /Only a Super admin/);
  assert.match(roleChangeBlocked("leader", "admin", "leader", 1)!, /Only a Super admin/);
  assert.match(roleChangeBlocked("super_admin", "leader", "leader", 2)!, /Only a Super admin/);
  // Super admins can do all of it, but never leave the community without one.
  assert.equal(roleChangeBlocked("member", "leader", "super_admin", 1), null);
  assert.equal(roleChangeBlocked("leader", "super_admin", "super_admin", 1), null);
  assert.match(roleChangeBlocked("super_admin", "leader", "super_admin", 1)!, /at least one Super admin/);
  assert.equal(roleChangeBlocked("super_admin", "leader", "super_admin", 2), null);
});

test("error codes are found in message, details or hint", () => {
  assert.equal(errorHasCode({ message: "second_step_required", code: "P0001" }, "second_step_required"), true);
  assert.equal(errorHasCode({ message: "x", details: "target: second_step_required" }, "second_step_required"), true);
  assert.equal(errorHasCode({ message: "last_leader" }, "second_step_required"), false);
  assert.equal(errorHasCode(null, "second_step_required"), false);
});

test("query params are read safely", () => {
  assert.deepEqual(parseMemberQuery({}), { q: "", role: null, page: 1 });
  assert.deepEqual(parseMemberQuery({ q: "  Asha   Rao ", role: "admin", page: "3" }), { q: "Asha Rao", role: "admin", page: 3 });
  assert.deepEqual(parseMemberQuery({ role: "owner", page: "-2" }), { q: "", role: null, page: 1 });
  assert.deepEqual(parseMemberQuery({ q: ["a", "b"], page: "abc" }), { q: "a", role: null, page: 1 });
  assert.equal(parseMemberQuery({ q: "x".repeat(200) }).q.length, 80);
});

test("search escapes LIKE wildcards and can't break the or= filter", () => {
  assert.equal(likePattern("50%_off"), "%50\\%\\_off%");
  assert.equal(memberSearchFilter("asha"), 'full_name.ilike."%asha%",username.ilike."%asha%",email.ilike."%asha%"');
  const f = memberSearchFilter('a,b"c*');
  assert.equal(f.split(",full_name").length, 1);
  assert.ok(f.startsWith('full_name.ilike."%a,b\\"c%"'));
  assert.ok(!f.includes("*"));
  assert.ok(memberSearchFilter("a_b").includes('"%a\\\\_b%"'));
});

test("paging text and links", () => {
  assert.equal(showingText(pageInfo(2, 112)), "Showing 26–50 of 112");
  assert.equal(showingText(pageInfo(5, 112)), "Showing 101–112 of 112");
  assert.equal(pageInfo(9, 112).page, 5);
  assert.equal(showingText(pageInfo(1, 0)), "Showing 0 of 0");
  assert.equal(listHref("/leaders", { q: "", role: null, page: 1 }), "/leaders");
  assert.equal(listHref("/admin", { q: "a b", role: "leader", page: 2 }), "/admin?q=a+b&role=leader&page=2");
});

test("removal reasons are a fixed list", () => {
  assert.equal(isRemoveReason("fake_account"), true);
  assert.equal(isRemoveReason("because"), false);
});

test("activity lines are plain sentences with names", () => {
  assert.equal(describeActivity(act({ action: "role_changed", targetType: "user", targetId: "u-ravi", details: { from: "member", to: "admin" } }), names), "Asha Rao changed Ravi Kumar's role from Member to Admin.");
  assert.equal(describeActivity(act({ action: "role_changed", targetId: "u-gone", details: { from: "member", to: "leader" } }), names), "Asha Rao changed a deleted account's role from Member to Community Leader.");
  assert.equal(describeActivity(act({ action: "page_shown", targetType: "page", targetId: "learning", details: {} }), names, { learning: "Learning" }), "Asha Rao switched Learning on.");
  assert.equal(describeActivity(act({ action: "page_hidden", targetType: "page", targetId: "code-of-conduct", details: {} }), names), "Asha Rao switched Code of conduct off.");
  assert.equal(describeActivity(act({ action: "account_removed", targetId: "u-ravi", details: { reason: "fake_account" } }), names), "Asha Rao removed Ravi Kumar's account (reason: fake account).");
  const ev = { events: "Events" };
  assert.equal(describeActivity(act({ action: "page_shown", targetType: "page", targetId: "events", details: { asked_by: "u-ravi" } }), names, ev), "Asha Rao switched Events on.");
  assert.equal(describeActivity(act({ action: "page_hidden", targetType: "page", targetId: "events", details: null }), names, ev), "Asha Rao switched Events off.");
  assert.equal(describeActivity(act({ action: "something_new", targetType: "page", targetId: "events", details: {} }), names, ev), "Asha Rao: Something new.");
  assert.equal(describeActivity(act({ action: "account_deleted_by_owner", actorId: null, targetId: "u-x", details: {} }), names), "A member deleted their own account.");
  assert.equal(describeActivity(act({ action: "role_changed", actorId: null, targetId: "u-ravi", details: { from: "admin", to: "member" } }), names), "A deleted account changed Ravi Kumar's role from Admin to Member.");
});

test("super admin: who may lead, who is on the team, which roles each may give", () => {
  assert.deepEqual([canLead("member"), canLead("admin"), canLead("leader"), canLead("super_admin")], [false, false, true, true]);
  assert.deepEqual([isTeam("member"), isTeam("admin"), isTeam("leader"), isTeam("super_admin")], [false, true, true, true]);
  assert.deepEqual(assignableRoles("leader", "member"), ["member", "admin"]);
  assert.deepEqual(assignableRoles("leader", "leader"), []);
  assert.deepEqual(assignableRoles("leader", "super_admin"), []);
  assert.deepEqual(assignableRoles("super_admin", "member"), ["member", "admin", "leader", "super_admin"]);
  assert.deepEqual(assignableRoles("admin", "member"), []);
});
