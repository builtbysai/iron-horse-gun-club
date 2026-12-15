const test = require("node:test");
const assert = require("node:assert");
const I = require("../assets/lib/intake.js");
global.window = {};
require("../data/office-fixtures.js");
const F = global.window.IHOfficeFixtures;
const clone = (o) => JSON.parse(JSON.stringify(o));
const AT = "2026-12-15T12:00:00-05:00";
const ctx = (recs) => ({ records: recs });

test("walkthrough: received to active, in order", () => {
  let r = clone(F.applications[0]);
  const step = (action, edit) => { if (edit) edit(r); const o = I.advance(r, action, "tester", AT); assert.ok(o.ok, action + ": " + o.error); r = o.record; };
  step("start_check");
  assert.strictEqual(I.advance(r, "send_to_board", "t", AT).ok, false, "blocked with paperwork missing");
  step("send_to_board", (x) => I.CHECKLIST.forEach((c) => (x.checklist[c.id] = true)));
  step("approve");
  step("schedule_orientation");
  assert.strictEqual(I.advance(r, "complete_orientation", "t", AT).ok, false, "blocked without originals and payment");
  step("complete_orientation", (x) => { x.orientation.originalsVerified = true; x.orientation.paymentRecorded = true; });
  assert.strictEqual(r.status, "active");
  assert.deepStrictEqual(I.contradictions(r, ctx([r])), []);
  assert.ok(r.history.length >= 6);
});

test("guarded transitions: no skipping, no approving outside board review", () => {
  const r = clone(F.applications[0]);
  ["approve", "decline", "complete_orientation", "schedule_orientation", "send_to_board"].forEach((a) =>
    assert.strictEqual(I.advance(r, a, "t", AT).ok, false, a));
  const orig = JSON.stringify(r);
  I.advance(r, "start_check", "t", AT);
  assert.strictEqual(JSON.stringify(r), orig, "advance does not mutate the input");
});

test("contradictory records are flagged", () => {
  const p = I.contradictions(F.applications[2], ctx(F.applications));
  assert.ok(p.length >= 3, p.join(" | "));
  assert.ok(p.some((x) => /orientation/i.test(x)));
  assert.ok(p.some((x) => /original/i.test(x)));
});

test("duplicate application with case and space differences is flagged", () => {
  const p = I.contradictions(F.applications[3], ctx(F.applications));
  assert.ok(p.some((x) => /A-101/.test(x)), p.join(" | "));
});

test("declined with payment and no refund is flagged", () => {
  const r = Object.assign(clone(F.applications[1]), { status: "declined", decision: { result: "declined" }, orientation: { paymentRecorded: true } });
  assert.ok(I.contradictions(r, ctx([r])).some((x) => /refund/i.test(x)));
});

test("withdraw closes an open application", () => {
  const o = I.advance(clone(F.applications[0]), "withdraw", "t", AT);
  assert.ok(o.ok); assert.strictEqual(o.record.status, "withdrawn");
});

test("a closed duplicate does not flag itself or the open one", () => {
  const recs = clone(F.applications);
  recs[3] = I.advance(recs[3], "withdraw", "t", AT).record;
  assert.deepStrictEqual(I.contradictions(recs[3], ctx(recs)), []);
  assert.ok(!I.contradictions(recs[0], ctx(recs)).some((x) => /same email/.test(x)));
});

test("new application while membership is paused is flagged", () => {
  const p = I.contradictions(F.applications[0], { records: [F.applications[0]], membershipStatus: "paused" });
  assert.ok(p.some((x) => /not accepting/.test(x)));
});
