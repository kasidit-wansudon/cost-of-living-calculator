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
