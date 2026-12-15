const test = require("node:test");
const assert = require("node:assert");
const S = require("../assets/lib/sun.js");
const et = (d) => new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour: "numeric", minute: "2-digit" }).format(d);

test("sunset matches the club widget on Dec 15 and 16, 2026 (4:36 PM ET)", () => {
  assert.strictEqual(et(S.sunset(2026, 12, 15, 39.717, -74.969)), "4:36 PM");
  assert.strictEqual(et(S.sunset(2026, 12, 16, 39.717, -74.969)), "4:36 PM");
});
test("summer sunset handles daylight saving", () => {
  assert.match(et(S.sunset(2026, 6, 21, 39.717, -74.969)), /^8:3\d PM$/);
});
