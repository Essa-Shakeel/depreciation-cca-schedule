# Depreciation & CCA Schedule

Straight-line, declining balance, sum-of-years and Canadian CCA schedules in one tool.

**Live demo: [essa-shakeel.github.io/depreciation-cca-schedule/](https://essa-shakeel.github.io/depreciation-cca-schedule/)**

[![Depreciation & CCA Schedule screenshot](assets/preview.png)](https://essa-shakeel.github.io/depreciation-cca-schedule/)

[![tests](https://github.com/Essa-Shakeel/depreciation-cca-schedule/actions/workflows/test.yml/badge.svg)](https://github.com/Essa-Shakeel/depreciation-cca-schedule/actions/workflows/test.yml) ![license: MIT](https://img.shields.io/badge/license-MIT-blue) ![dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen)

Tool #77 of **[Finance 100](https://github.com/Essa-Shakeel/finance-100)**: 100 free, open-source money tools by [Essa Shakeel](https://www.essashakeel.com). Category: Business & Freelance.

## Features

- Straight-line, declining balance, double-declining, sum-of-years-digits and units of production
- Declining balance switches to straight-line once that gives a higher expense
- Canadian CCA pool with class rate and half-year rule toggle
- Additions by year for the CCA pool, with opening UCC, claim and closing UCC each year
- Year-by-year schedule table and bar chart of the expense
- Salvage value is never depreciated below

## How it works

Straight-line is `(cost - salvage) / life`. Declining balance takes `book value x rate` or straight-line on the remaining value, whichever is larger. CCA claims `rate x (opening UCC + additions x 0.5)` with the half-year rule on, and closing UCC is `opening UCC + additions - claim`.

The full method, assumptions and limits are on the page under **How it works**.

## Run it locally

No build step and no dependencies. It is plain HTML, CSS and JavaScript modules.

```bash
git clone https://github.com/Essa-Shakeel/depreciation-cca-schedule.git
cd depreciation-cca-schedule
npx serve .            # or: python -m http.server 8000
```

Then open the URL it prints. Browsers block JavaScript modules on `file://`, so you need a local server rather than double-clicking `index.html`.

## Tests

```bash
node --test "test/*.test.mjs"
```

All the math lives in `js/calc.js` as pure functions with unit tests in `test/`. `js/app.js` connects them to the page, and GitHub Actions runs the tests on every push.

```
index.html        page and inputs
js/calc.js        the finance math (pure, tested)
js/app.js         UI wiring
js/fin.js         shared finance helpers (PMT, NPV, IRR, ...)
js/ui.js          formatting, forms, CSV, local storage
js/chart.js       tiny canvas charts, no libraries
test/             node:test unit tests
```

## Privacy

Everything runs in your browser. No accounts, no tracking, no server: nothing you type leaves your device.

## Disclaimer

This is an educational tool, not financial, tax, legal or investment advice. Check the results against official sources or a qualified professional before you make decisions.

## Contributing

Issues and pull requests are welcome. Keep the zero-dependency approach and add a test for any change to `js/calc.js`.

## License

[MIT](LICENSE) © 2026 [Essa Shakeel](https://www.essashakeel.com)
