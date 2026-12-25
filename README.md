# Cost of Living Calculator

Compares the monthly cost of living in Bangkok and Mexico City: six categories with sliders, income, charts, and amounts in baht, pesos or dollars. The page is in Thai.

Live: https://kasidit-wansudon.github.io/cost-of-living-calculator/

A small static page from March 2026, no build step; Chart.js comes from a CDN.

## Run

Open `index.html` in a browser.

## Test

```bash
node --test
```

The tests cover the money rules in `calc.js`: conversion, daily and fixed rate, formatting, allowed ranges, comparison. They need no network. Three more check that the dark theme settings and the shorter radar scale for phones are still in `index.html`; they do not open a browser.

## Good to know

- The start values are rounded example figures from March 2026 (the page names Numbeo and Expatistan) and the incomes are examples. Change them to your own.
- The exchange rate is the daily one of the European Central Bank, from [frankfurter.dev](https://frankfurter.dev/); if that fails, the one of [exchangerate-api.com](https://www.exchangerate-api.com). Both are free and need no key.
- Without a usable answer the page works with the fixed rate of March 2026 in `calc.js` (1 USD = 35.2 THB = 20.1 MXN). The line under the title always shows the rate in use and its date.
- The amounts are kept in baht. Another rate changes the pesos and dollars, not the baht.
- Your amounts are neither stored nor sent. The browser asks the rate source the same question for every visitor, without cookies or the address of the page. Like the hosts of the fonts and of Chart.js, it sees the visitor's IP address.

## Publish

GitHub Pages serves the `main` branch; every push is published.
