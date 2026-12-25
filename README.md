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

The tests cover the money rules in `calc.js`: conversion, formatting, allowed ranges, comparison. Three more check that the dark theme settings and the shorter radar scale for phones are still in `index.html`; they do not open a browser.

## Good to know

- The start values are rounded example figures from March 2026 (the page names Numbeo and Expatistan) and the incomes are examples. Change them to your own.
- The exchange rate is fixed in `calc.js` (1 USD = 35.2 THB = 20.1 MXN) and is not updated.
- Nothing is stored or sent.

## Publish

GitHub Pages serves the `main` branch; every push is published.
