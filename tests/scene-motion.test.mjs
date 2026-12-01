import assert from 'node:assert/strict';
import test from 'node:test';
import { drawSectionField } from '../js/scene-field.js';

const ids = ['hero', 'about', 'skills', 'projects', 'contact'];
const ranges = ids.map((id, i) => ({ id, top: i * 1000, bottom: (i + 1) * 1000 }));

function frame(scroll, time = 2, width = 1200) {
  const paths = [];
  const weights = [];
  const ctx = {
    save() {}, restore() {}, translate() {}, rotate() {}, beginPath() {}, moveTo() {},
    lineTo(x, y) { assert.ok(Number.isFinite(x) && Number.isFinite(y)); paths.push([x, y]); },
    arc() {}, fill() {}, stroke() {},
    set globalAlpha(value) { weights.push(value); },
  };
  drawSectionField(ctx, ranges, width, 800, scroll, time, { x: 0, y: 0 });
  return { paths, weights };
}

test('each section draws its own moving wireframe with finite projected coordinates', () => {
  const profiles = new Set();
  for (let i = 0; i < ids.length; i++) {
    const scroll = 1000 * i + 100;
    const { paths, weights } = frame(scroll);
    assert.equal(weights.length, 1);
    assert.ok(paths.length > 10);
    assert.notDeepEqual(paths, frame(scroll, 4).paths);
    profiles.add(JSON.stringify(paths));
  }
  assert.equal(profiles.size, ids.length);
});

test('neighboring backgrounds share the viewport without rendering distant sections', () => {
  const { weights } = frame(600);
  assert.equal(weights.length, 2);
  assert.equal(weights[0], weights[1]);
  assert.deepEqual(frame(8000).weights, []);
});

test('the narrow layout draws fewer contour segments', () => {
  assert.ok(frame(1100, 2, 390).paths.length < frame(1100).paths.length);
});
