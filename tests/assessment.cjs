const { test } = require("node:test");
const assert = require("node:assert/strict");
const { assess } = require("../node_modules/.cache/kemaris-tests/simulator.js");
const { banks } = require("../node_modules/.cache/kemaris-tests/bankProfiles.js");

const buyer = {
  name: "", net: 4250, debt: 650, age: 32, price: 234000,
  margin: 90, years: 35, existingHomes: 0,
};

test("one set of inputs produces seven lender rows and uses net income throughout", () => {
  const r = assess(buyer);
  assert.equal(new Set(r.comparisons.map(b => b.name)).size, 7);
  assert.equal(r.currentDSR, 650 / 4250 * 100);
  for (const row of r.comparisons) assert.equal(row.dsr, (650 + row.monthly) / 4250 * 100);
  assert.throws(() => assess({ ...buyer, net: 0 }));
});

test("CIMB uses the financed amount for tiers and matches its published example", () => {
  const cimb = banks.find(bank => bank.name === "CIMB");
  assert.deepEqual([199999, 200000, 350000, 350001, 500000, 500001].map(cimb.rate),
    [5.2, 5.1, 5.1, 4.9, 4.9, 4.8]);
  const r = assess({ ...buyer, price: 500000, margin: 70, years: 30 });
  assert.ok(Math.abs(r.comparisons.find(b => b.name === "CIMB").monthly - 1900.32) < .01);
});

test("requested full financing and conditional bank caps flow through to deposit range", () => {
  assert.equal(assess({ ...buyer, margin: 100 }).depositRange, "RM 0");
  const r = assess({ ...buyer, margin: 100, existingHomes: 2 });
  assert.equal(r.comparisons[0].margin, 70);
  assert.equal(r.comparisons.find(b => b.name === "LPPSA").margin, 100);
  assert.equal(r.depositRange, "RM 0 – RM 70,200");
  assert.throws(() => assess({ ...buyer, margin: 101 }));
});

test("LPPSA terms, price and published eligibility note are distinct from bank assumptions", () => {
  const r = assess({ ...buyer, age: 30, years: 40 });
  const scheme = r.comparisons.find(b => b.name === "LPPSA");
  assert.equal(scheme.term, 40);
  assert.equal(scheme.rate, 4);
  assert.match(scheme.limit, /80%/);
  assert.equal(r.comparisons[0].term, 35);
  assert.equal(r.comparisons[0].limit, "Confirm with lender");
  assert.equal(assess({ ...buyer, years: 40 }).comparisons.at(-1).term, 35);
});

test("rows outside the modelled term stay visible and do not distort ranges", () => {
  const r = assess({ ...buyer, age: 70 });
  assert.equal(r.comparisons[0].monthly, null);
  assert.equal(r.comparisons.at(-1).term, 20);
  assert.doesNotMatch(r.monthlyRange, /–|NaN/);
  assert.throws(() => assess({ ...buyer, age: 90 }));
});
