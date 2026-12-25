const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const page = readFileSync(join(__dirname, '../index.html'), 'utf8');

test('the dark theme tells the browser to draw its own controls dark', () => {
  const dark = page.match(/\[data-theme="dark"\]\s*\{([^}]*)\}/)[1];
  assert.match(dark, /color-scheme:\s*dark/);
});

test('the radar scale draws no white boxes behind its numbers', () => {
  const radar = page.split('\n').find((line) => line.includes("if(t==='radar')"));
  assert.match(radar, /showLabelBackdrop:false/);
});

test('the radar scale shows at most six numbers on a phone and keeps its steps on a computer', () => {
  const radar = page.split('\n').find((line) => line.includes("if(t==='radar')"));
  const limit = new Function('x', `return (${radar.match(/maxTicksLimit:(x=>[^,}]*,[^,}]*)/)?.[1]})(x)`);
  assert.equal(limit({ chart: { width: 292, height: 300 } }), 6);
  assert.equal(limit({ chart: { width: 420, height: 1200 } }), 11);
});
