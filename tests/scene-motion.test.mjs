import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { drawSignalField, getFieldProfile } from '../js/scene-field.js';

function frame(scroll, time = 2, width = 1200, pointer) {
  const paths = [];
  const ctx = {
    beginPath() {}, moveTo(x, y) { paths.push([x, y]); }, arc() {}, fill() {}, stroke() {},
    lineTo(x, y) { assert.ok(Number.isFinite(x) && Number.isFinite(y)); paths.push([x, y]); },
  };
  drawSignalField(ctx, width, 800, scroll, time, pointer);
  return paths;
}

test('the background field is one continuous motif that moves with time and scroll', () => {
  const still = frame(1000);
  assert.ok(still.length > 100);
  assert.notDeepEqual(still, frame(1000, 4));
  assert.notDeepEqual(still, frame(1600));
  // Same number of lines and samples in every section: the style never switches.
  for (const scroll of [0, 900, 1800, 2700, 3600]) assert.equal(frame(scroll).length, still.length);
});

test('the pointer bends the field only where it is', () => {
  const flat = frame(0, 2, 1200, { x: 300, y: 600, strength: 0 });
  const bent = frame(0, 2, 1200, { x: 300, y: 600, strength: 1 });
  const changed = bent.filter(([, y], i) => Math.abs(y - flat[i][1]) > .5).map(([x]) => x);
  assert.ok(changed.length > 0);
  assert.ok(changed.every((x) => x < 900));
});

test('the narrow layout draws fewer lines and samples', () => {
  assert.ok(getFieldProfile(390).lines < getFieldProfile(1200).lines);
  assert.ok(frame(0, 2, 390).length < frame(0).length);
});

test('sections no longer paint their own background tint', () => {
  const css = ['sections', 'scene-motion'].map((file) => readFileSync(new URL(`../css/${file}.css`, import.meta.url), 'utf8')).join('\n');
  assert.doesNotMatch(css, /--light-origin|\.(?:about|skills|contact)-section[^{]*\{[^}]*background(?:-color)?:/);
});
