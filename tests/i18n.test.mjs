import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { t, translateTerm } from '../js/i18n.js';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const html = read('index.html');
const source = read('js/i18n.js');
const fakeDocument = (lang) => ({ documentElement: { dataset: { lang } } });

test('every translation key used in the page exists in English', () => {
  const keys = new Set([
    ...[...html.matchAll(/data-i18n(?:-html)?="([^"]+)"/g)].map((match) => match[1]),
    ...[...html.matchAll(/data-i18n-attr="([^"]+)"/g)].flatMap((match) => match[1].split(';').map((pair) => pair.split(':')[1].trim())),
  ]);
  assert.ok(keys.size > 60);
  const missing = [...keys].filter((key) => !source.includes(`'${key}':`));
  assert.deepEqual(missing, []);
});

test('the title stays Desenvolvedor / Developer and never AI Engineer', () => {
  assert.equal(t('meta.title', {}, fakeDocument('en')), 'Fernando Felippe | Developer');
  assert.equal(t('hero.role', {}, fakeDocument('en')), 'Developer');
  assert.doesNotMatch(html + source, /AI Engineer\b(?!ing)/);
});

test('script strings default to Portuguese and interpolate values', () => {
  assert.equal(t('js.menuOpen', {}, undefined), 'Abrir menu');
  assert.equal(t('js.position', { name: 'StudyFlow', index: 2, total: 2 }, fakeDocument('pt')), 'StudyFlow, projeto 2 de 2');
  assert.equal(t('js.position', { name: 'StudyFlow', index: 2, total: 2 }, fakeDocument('en')), 'StudyFlow, project 2 of 2');
  assert.equal(translateTerm('Agentes de IA', fakeDocument('en')), 'AI Agents');
  assert.equal(translateTerm('Agentes de IA', fakeDocument('pt')), 'Agentes de IA');
});

test('the page has a favicon, a touch icon and an absolute share image', () => {
  assert.match(html, /<link rel="icon" href="images\/favicon\.svg" type="image\/svg\+xml">/);
  assert.match(html, /<meta property="og:image" content="https:\/\/[^"]+\/images\/og-image\.png">/);
  assert.match(html, /<meta name="twitter:card" content="summary_large_image">/);
  for (const file of ['images/favicon.svg', 'images/apple-touch-icon.png', 'images/og-image.png']) {
    assert.ok(existsSync(new URL(`../${file}`, import.meta.url)), file);
  }
});

test('only skills backed by a published project are linked to it', () => {
  const declared = [...html.matchAll(/data-skills="([^"]+)"/g)].flatMap((match) => match[1].split('|'));
  const listed = new Set([...html.matchAll(/<li>([^<]+)<\/li>/g)].map((match) => match[1].replace('&amp;', '&')));
  assert.ok(declared.length > 0);
  assert.deepEqual(declared.filter((skill) => !listed.has(skill)), []);
  assert.ok(!declared.includes('Agentes de IA'));
});
