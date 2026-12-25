const test = require('node:test');
const assert = require('node:assert/strict');

const NOW = Date.parse('2026-12-25T12:00:00Z');
const ecb = (thb, mxn, date = '2026-12-24') => [{ date, base: 'USD', quote: 'MXN', rate: mxn }, { date, base: 'USD', quote: 'THB', rate: thb }];
const other = (thb, mxn, day = '2026-12-25') => ({ time_last_update_unix: Date.parse(day) / 1000, rates: { THB: thb, MXN: mxn } });
const down = () => { throw new Error('no network'); };

/** A fresh calc.js, as after opening the page, with these answers from the two sources. */
async function open(first, second) {
  delete require.cache[require.resolve('../calc.js')];
  const calc = require('../calc.js');
  const asked = [];
  calc.changed = await calc.loadRate(async (url) => {
    asked.push(url);
    return url.includes('frankfurter') ? first() : second();
  }, NOW);
  return { calc, asked };
}

test('the daily rate is used and shown with its own date', async () => {
  const { calc, asked } = await open(() => ecb(33.91, 19.9364), down);
  assert.equal(calc.changed, true);
  assert.equal(calc.format(33910, 'USD'), '$1,000 USD');
  assert.equal(calc.format(33910, 'MXN'), '$19,936 MXN');
  assert.equal(calc.rateText(), '1 USD = 33.91 ฿ / 19.94 MXN · อัตราวันที่ 24 ธ.ค. 2026');
  assert.equal(asked.length, 1);
});

test('the second source answers when the first fails, is wrong or is too old', async () => {
  for (const first of [down, () => ({}), () => [], () => ecb(0, 20), () => ecb('33', 20), () => ecb(339, 20), () => ecb(33, 20, '2026-12-01'), () => ecb(33, 20, 'soon')]) {
    const { calc } = await open(first, () => other(34, 20));
    assert.deepEqual([calc.FX.THB, calc.FX.MXN, calc.FX.day], [34, 20, '2026-12-25']);
    assert.match(calc.FX.source.home, /exchangerate-api/);
  }
});

test('without a usable answer the fixed rate stays, and the page says so', async () => {
  for (const [first, second] of [[down, down], [() => null, () => null], [() => ecb(3, 20), () => other(34, NaN)]]) {
    const { calc } = await open(first, second);
    assert.equal(calc.changed, false);
    assert.equal(calc.format(35200, 'MXN'), '$20,100 MXN');
    assert.equal(calc.rateText(), '1 USD = 35.20 ฿ / 20.10 MXN · อัตราคงที่ มี.ค. 2026');
  }
});

test('the addresses of the sources carry nothing but the currencies', async () => {
  const { asked } = await open(down, down);
  assert.deepEqual(asked, [
    'https://api.frankfurter.dev/v2/rates?base=USD&quotes=THB,MXN&providers=ECB',
    'https://open.er-api.com/v6/latest/USD',
  ]);
});
