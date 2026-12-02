// UI wiring for the Depreciation & CCA Schedule.
import { $, money, num, readForm, onInput, kpis, table, toNumber, ready } from './ui.js';
import { barChart } from './chart.js';
import { schedule, ccaSchedule, METHODS } from './calc.js';

const form = $('#inputs');

function render() {
  const f = readForm(form);
  const cca = f.method === 'cca';
  const r = cca
    ? ccaSchedule({ additions: [f.add1, f.add2, f.add3], rate: f.ccaRate, halfYear: f.halfYear, years: f.life })
    : schedule({ method: f.method, cost: f.cost, salvage: f.salvage, life: f.life, rate: f.rate, units: String(f.units).split(',').map((v) => toNumber(v) || 0) });
  const rows = r.rows;
  const first = rows.length ? rows[0].expense : 0;
  const last = rows.length ? rows[rows.length - 1].closing : 0;

  kpis($('#kpis'), [
    { label: 'Total over the schedule', value: money(r.total), tone: 'main' },
    { label: cca ? 'CCA claim in year 1' : 'Expense in year 1', value: money(first) },
    { label: cca ? 'Closing UCC' : 'Book value at end', value: money(last) },
    { label: 'Years shown', value: num(rows.length) },
  ]);

  $('#verdict').textContent = rows.length
    ? `${METHODS[f.method]}: ${money(first)} in year 1 and ${money(r.total)} over ${num(rows.length)} years.`
    : 'Enter at least one unit count to see a schedule.';

  table($('#table'), cca ? ['Year', 'Opening UCC', 'Additions', 'CCA claim', 'Closing UCC'] : ['Year', 'Opening', 'Expense', 'Closing'],
    rows.map((x) => (cca
      ? [x.year, money(x.opening), money(x.additions), money(x.expense), money(x.closing)]
      : [x.year, money(x.opening), money(x.expense), money(x.closing)])),
    { num: cca ? [1, 2, 3, 4] : [1, 2, 3] });

  barChart($('#chart'), {
    labels: rows.map((x) => `Year ${x.year}`),
    series: [{ name: cca ? 'CCA claim' : 'Expense', data: rows.map((x) => x.expense) }],
    y: (v) => money(v, 0),
  });
}

onInput(form, render);
render();
ready();
