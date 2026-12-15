// Bulletin audience, exclusions and retry behaviour. Run: node --test tests/
const test = require("node:test");
const assert = require("node:assert");
const B = require("../assets/lib/bulletin.js");
global.window = {};
require("../data/office-fixtures.js");
const F = global.window.IHOfficeFixtures;
const clone = (o) => JSON.parse(JSON.stringify(o));

test("overlapping lists collapse to one recipient per address", () => {
  const a = B.buildAudience({ id: "T1", kind: "required", listIds: ["L1", "L2", "L3", "L4"] }, F.contacts, F.lists);
  const addrs = a.email.map((r) => r.email);
  assert.strictEqual(new Set(addrs).size, addrs.length, "no address twice");
  const avery = a.email.find((r) => r.email === "avery@example.org");
  assert.deepStrictEqual(avery.contactIds.sort(), ["c01", "c13"], "two Avery records, one copy");
  assert.ok(avery.via.includes("Members 2026") && avery.via.includes("RSO volunteers"), "records which lists it came from");
  const fam = a.email.find((r) => r.email === "family.example@example.com");
  assert.strictEqual(fam.contactIds.length, 2, "case and space differences merge");
  assert.ok(a.counts.listEntries > a.counts.uniquePeople, "list entries > people");
  assert.strictEqual(a.counts.merged, 2);
});

test("every exclusion has a reason; lapsed and pending never get a copy", () => {
  const a = B.buildAudience({ id: "T2", kind: "required", listIds: ["L1", "L2", "L3", "L4"] }, F.contacts, F.lists);
  a.excluded.forEach((x) => assert.ok(x.reason && x.reason.length > 10));
  const out = a.excluded.map((x) => x.contactId);
  assert.ok(out.includes("c10") && out.includes("c11"));
  assert.ok(!a.email.some((r) => r.contactIds.includes("c10")));
});

test("required notice: no email or bounced goes on paper; opted-out still gets it", () => {
  const a = B.buildAudience({ id: "T3", kind: "required", listIds: ["L1"] }, F.contacts, F.lists);
  const paper = a.paper.map((p) => p.contactId).sort();
  assert.deepStrictEqual(paper, ["c02", "c05", "c07", "c09"]); // c02 asked for both
  assert.ok(a.email.some((r) => r.contactIds.includes("c06")), "opt-out covers optional updates only");
});

test("optional update: opted out, paper-only, bounced and no-email are left out with reasons", () => {
  const a = B.buildAudience({ id: "T4", kind: "optional", listIds: ["L1"] }, F.contacts, F.lists);
  assert.strictEqual(a.paper.length, 0);
  const byId = Object.fromEntries(a.excluded.map((x) => [x.contactId, x.reason]));
  assert.strictEqual(byId.c06, B.REASONS.optedOut);
  assert.strictEqual(byId.c09, B.REASONS.paperOptional);
  assert.strictEqual(byId.c07, B.REASONS.bouncedOptional);
  assert.strictEqual(byId.c05, B.REASONS.paperOptional);
});

test("retry sends only to deferred addresses; repeat send sends nothing", () => {
  const a = B.buildAudience({ id: "T5", kind: "required", listIds: ["L1", "L2"] }, F.contacts, F.lists);
  const outbox = {};
  const r1 = B.send(a, outbox);
  assert.strictEqual(r1.attempted.length, a.email.length);
  const s1 = B.summarize(a, outbox);
  assert.strictEqual(s1.deferred, 2); // finley.slow, lane.slow
  assert.strictEqual(s1.bounced, 1); // harper.bounce
  const r2 = B.send(a, outbox);
  assert.deepStrictEqual(r2.attempted.map((x) => x.email).sort(), ["finley.slow@example.net", "lane.slow@example.org"]);
  const r3 = B.send(a, outbox);
  assert.strictEqual(r3.attempted.length, 0, "third press sends nothing");
  Object.values(outbox).forEach((rec) => {
    const delivered = rec.log.filter((l) => l.status === "delivered").length;
    assert.ok(delivered <= 1, rec.email + " delivered at most once");
  });
  assert.strictEqual(outbox["T5:harper.bounce@example.com"].attempts, 1, "bounce not retried");
});

test("a send already in progress is not started twice", () => {
  const a = B.buildAudience({ id: "T6", kind: "optional", listIds: ["L2"] }, F.contacts, F.lists);
  const outbox = {};
  outbox[a.email[0].key] = { key: a.email[0].key, email: a.email[0].email, status: "sending", attempts: 1, log: [] };
  const r = B.send(a, outbox);
  assert.ok(r.skipped.some((s) => s.key === a.email[0].key));
});

test("same address in a different bulletin is a different send", () => {
  const a = B.buildAudience({ id: "X1", kind: "optional", listIds: ["L2"] }, F.contacts, F.lists);
  const b = B.buildAudience({ id: "X2", kind: "optional", listIds: ["L2"] }, F.contacts, F.lists);
  const outbox = {};
  B.send(a, outbox);
  const r = B.send(b, outbox);
  assert.ok(r.attempted.length > 0);
});

test("fixtures use reserved example domains only", () => {
  F.contacts.concat(F.applications).forEach((c) => {
    if (c.email.trim()) assert.match(c.email.trim().toLowerCase(), /@example\.(org|com|net)$/);
  });
});
