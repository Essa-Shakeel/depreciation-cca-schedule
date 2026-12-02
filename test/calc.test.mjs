import { test } from 'node:test';
import assert from 'node:assert/strict';
import { schedule, ccaSchedule } from '../js/calc.js';

const near = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `expected ${b}, got ${a}`);
const exp = (r) => r.rows.map((x) => x.expense);

// Hand-worked: (10000 - 1000) / 5 = 1800 a year, and book value ends at salvage 1000.
test('straight-line: 10,000 cost, 1,000 salvage, 5 years is 1,800 a year', () => {
  const r = schedule({ method: 'sl', cost: 10000, salvage: 1000, life: 5 });
  assert.deepEqual(exp(r), [1800, 1800, 1800, 1800, 1800]);
  near(r.rows[4].closing, 1000);
});

// Hand-worked: half-year rule. Year 1 base = 10,000 x 0.5 = 5,000; claim 20% = 1,000.
// Closing UCC = 10,000 - 1,000 = 9,000; year 2 claim = 9,000 x 20% = 1,800.
test('CCA class 8 at 20% with the half-year rule: 1,000 then 1,800', () => {
  const r = ccaSchedule({ additions: [10000], rate: 20, halfYear: true, years: 2 });
  near(r.rows[0].expense, 1000);
  near(r.rows[1].expense, 1800);
});

// Hand-worked: without the half-year rule, year 1 = 10,000 x 20% = 2,000; year 2 = 8,000 x 20% = 1,600.
test('CCA without the half-year rule takes the full base in year 1', () => {
  const r = ccaSchedule({ additions: [10000], rate: 20, halfYear: false, years: 2 });
  assert.deepEqual(exp(r), [2000, 1600]);
});

// Hand-worked: year 2 base = UCC 9,000 + half of 5,000 = 11,500; claim 20% = 2,300.
test('CCA later additions get the half-year rule too', () => {
  const r = ccaSchedule({ additions: [10000, 5000], rate: 20, halfYear: true, years: 2 });
  near(r.rows[1].opening, 9000);
  near(r.rows[1].expense, 2300);
});

// Hand-worked: sum-of-years = 5 + 4 + 3 + 2 + 1 = 15. Year 1 = 9,000 x 5/15 = 3,000; year 5 = 9,000 x 1/15 = 600.
test('sum-of-years-digits: 3,000, 2,400, 1,800, 1,200, 600', () => {
  const r = schedule({ method: 'syd', cost: 10000, salvage: 1000, life: 5 });
  assert.deepEqual(exp(r), [3000, 2400, 1800, 1200, 600]);
});

// Hand-worked: double rate 40%. Year 1 = 10,000 x 40% = 4,000 (straight-line would be 1,800).
// Y2 2,400, Y3 1,440, Y4 864. Year 5 opening 1,296: 40% gives 518.40, but only 296 is left above salvage.
test('double-declining balance stops at salvage: 4,000, 2,400, 1,440, 864, 296', () => {
  const r = schedule({ method: 'ddb', cost: 10000, salvage: 1000, life: 5 });
  near(r.rows[0].expense, 4000);
  assert.deepEqual(exp(r).map((x) => Math.round(x * 100) / 100), [4000, 2400, 1440, 864, 296]);
  near(r.rows[4].closing, 1000);
  near(r.total, 9000);
});

// Hand-worked: 20% rate on 10,000 gives 2,000 in year 1. From year 2 straight-line on the
// remaining book value is higher (8,000 - 1,000 = 7,000 over 4 years = 1,750), so every later year is 1,750.
test('declining balance switches to straight-line once that is higher', () => {
  const r = schedule({ method: 'db', cost: 10000, salvage: 1000, life: 5, rate: 20 });
  assert.deepEqual(exp(r), [2000, 1750, 1750, 1750, 1750]);
});

// Hand-worked: Realistic van. 42,850 x 30% = 12,855, which beats straight-line 38,850 / 7 = 5,550. Closing 29,995.
test('declining balance on a realistic van: year 1 is 12,855', () => {
  const r = schedule({ method: 'db', cost: 42850, salvage: 4000, life: 7, rate: 30 });
  near(r.rows[0].expense, 12855);
  near(r.rows[0].closing, 29995);
});

// Hand-worked: 9,000 spread by units 1,000 / 10,000 = 900; 2,000 / 10,000 = 1,800; 3,000 / 10,000 = 2,700.
test('units of production: expense follows units produced each year', () => {
  const r = schedule({ method: 'uop', cost: 10000, salvage: 1000, units: [1000, 2000, 3000, 2000, 2000] });
  assert.deepEqual(exp(r), [900, 1800, 2700, 1800, 1800]);
});

test('edge cases: zero cost, salvage above cost, zero life and no units give zeros and no NaN', () => {
  assert.equal(schedule({ method: 'sl', cost: 0, salvage: 0, life: 5 }).total, 0);
  assert.equal(schedule({ method: 'db', cost: 500, salvage: 900, life: 3, rate: 30 }).total, 0);
  assert.equal(schedule({ method: 'sl', cost: 1200, salvage: 0, life: 0 }).rows.length, 1);
  const none = schedule({ method: 'uop', cost: 5000, units: [] });
  assert.deepEqual(none.rows, []);
  assert.equal(none.total, 0);
  assert.equal(ccaSchedule({ additions: [], rate: 20, years: 3 }).total, 0);
});
