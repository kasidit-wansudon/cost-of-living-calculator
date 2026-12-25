const test = require('node:test');
const assert = require('node:assert/strict');
const { convert, format, clamp, total, compare, share } = require('../calc.js');

test('baht are converted through the dollar', () => {
  assert.equal(convert(352, 'THB'), 352);
  assert.equal(convert(352, 'USD'), 10);
  assert.ok(Math.abs(convert(352, 'MXN') - 201) < 1e-9);
});

test('pesos and dollars can be told apart, minus comes first', () => {
  assert.equal(format(35200, 'THB'), '฿35,200');
  assert.equal(format(35200, 'USD'), '$1,000 USD');
  assert.equal(format(35200, 'MXN'), '$20,100 MXN');
  assert.equal(format(-5000, 'THB'), '-฿5,000');
  assert.equal(format(-0.4, 'THB'), '฿0');
});

test('typed values stay in the allowed range', () => {
  assert.equal(clamp('3', 5000, 80000), 5000);
  assert.equal(clamp('999999', 5000, 80000), 80000);
  assert.equal(clamp('', 0, 20000), 0);
  assert.equal(clamp('21800', 5000, 80000), 21800);
});

test('totals and comparison', () => {
  const values = { rent: { bkk: 100, cdmx: 150 }, fun: { bkk: 0, cdmx: 50 } };
  assert.equal(total(values, 'bkk'), 100);
  assert.equal(total(values, 'cdmx'), 200);
  assert.deepEqual(compare(100, 200), { cheaper: 'BKK', diff: 100, pct: 50 });
  assert.deepEqual(compare(200, 100), { cheaper: 'CDMX', diff: 100, pct: 50 });
});

test('equal costs name no winner and zero gives no NaN', () => {
  assert.deepEqual(compare(500, 500), { cheaper: null, diff: 0, pct: 0 });
  assert.deepEqual(compare(0, 0), { cheaper: null, diff: 0, pct: 0 });
  assert.equal(share(0, 0), 0);
});
