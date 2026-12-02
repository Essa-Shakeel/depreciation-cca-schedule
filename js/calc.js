// Pure depreciation and CCA math for the Depreciation & CCA Schedule. No DOM access: unit-tested in Node.
import { clamp, sum } from './fin.js';

export const METHODS = { sl: 'Straight-line', db: 'Declining balance', ddb: 'Double-declining balance', syd: 'Sum-of-years-digits', uop: 'Units of production', cca: 'Canadian CCA (class rate)' };

const pos = (x) => Math.max(0, Number(x) || 0);

/**
 * Book depreciation schedule. Rows: year, opening, expense, closing.
 * Declining balance takes the larger of rate x opening book value and straight-line over the remaining life,
 * so it switches to straight-line once that is higher. Expense never takes book value below salvage.
 * @param {{method:string, cost:number, salvage:number, life:number, rate:number, units:number[]}} o
 *   rate in percent (30 means 30%). units: production per year, used only by 'uop' (its length is the life).
 */
export function schedule({ method = 'sl', cost = 0, salvage = 0, life = 5, rate = 0, units = [] } = {}) {
  const c0 = pos(cost);
  const floor = Math.min(pos(salvage), c0); // salvage cannot exceed cost
  const base = c0 - floor;
  const n = method === 'uop' ? units.length : clamp(Math.round(pos(life)) || 1, 1, 100);
  const r = pos(rate) / 100;
  const totalUnits = sum(units.map(pos));
  const rows = [];
  let opening = c0;
  for (let y = 1; y <= n; y++) {
    const left = n - y + 1;
    let e;
    if (method === 'sl') e = base / n;
    else if (method === 'syd') e = (base * left) / ((n * (n + 1)) / 2);
    else if (method === 'db' || method === 'ddb') {
      const dbRate = method === 'ddb' ? 2 / n : r;
      e = Math.max(opening * dbRate, (opening - floor) / left);
    } else if (method === 'uop') e = totalUnits ? (base * pos(units[y - 1])) / totalUnits : 0;
    else e = 0;
    e = clamp(e, 0, Math.max(0, opening - floor));
    const closing = opening - e;
    rows.push({ year: y, opening, expense: e, closing });
    opening = closing;
  }
  return { rows, total: sum(rows.map((x) => x.expense)) };
}

/**
 * Canadian CCA on one class pool. Half-year rule: the claim base is opening UCC plus half of each year's
 * net additions. Closing UCC is opening + full additions - claim, so the other half reaches next year's base.
 * @param {{additions:number[], rate:number, halfYear:boolean, years:number}} o rate in percent.
 */
export function ccaSchedule({ additions = [], rate = 20, halfYear = true, years = 5 } = {}) {
  const r = Math.min(1, pos(rate) / 100);
  const n = clamp(Math.round(pos(years)) || 1, 1, 100);
  const rows = [];
  let ucc = 0;
  for (let y = 1; y <= n; y++) {
    const add = pos(additions[y - 1]);
    const opening = ucc;
    const claim = (opening + add * (halfYear ? 0.5 : 1)) * r;
    ucc = opening + add - claim;
    rows.push({ year: y, opening, additions: add, expense: claim, closing: ucc });
  }
  return { rows, total: sum(rows.map((x) => x.expense)) };
}
