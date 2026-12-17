import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
const read = (path) => readFileSync(resolve(projectRoot, path), 'utf8');

function classList() {
  const values = new Set();
  return { add: (...v) => v.forEach((x) => values.add(x)), remove: (...v) => v.forEach((x) => values.delete(x)), contains: (v) => values.has(v), toggle(v, force) { const next = force ?? !values.has(v); next ? values.add(v) : values.delete(v); } };
}

function eventTarget(properties = {}) {
  const listeners = new Map();
  return { ...properties, addEventListener(type, fn) { const set = listeners.get(type) ?? new Set(); set.add(fn); listeners.set(type, set); }, removeEventListener(type, fn) { listeners.get(type)?.delete(fn); }, emit(type, event = {}) { for (const fn of listeners.get(type) ?? []) fn({ target: this, ...event }); }, listenerCount: (type) => listeners.get(type)?.size ?? 0 };
}

function element(attributes = {}) {
  const attrs = new Map(Object.entries(attributes));
  const el = eventTarget({ classList: classList(), hidden: true, focusCount: 0, getAttribute: (name) => attrs.get(name) ?? null, setAttribute: (name, value) => attrs.set(name, String(value)), focus() { el.focusCount += 1; }, contains: (candidate) => candidate === el });
  return el;
}

function canvasFixture({ finePointer = true, width = 1200 } = {}) {
  const animationFrames = new Map();
  const timers = new Map();
  let frameId = 0;
  let timerId = 0;
  const context = { arcs: 0, fillStyles: [], strokeStyles: [], arc() { this.arcs += 1; }, beginPath() {}, clearRect() {}, fill() { this.fillStyles.push(this.fillStyle); }, lineTo() {}, moveTo() {}, setTransform(...values) { this.transform = values; }, stroke() { this.strokeStyles.push(this.strokeStyle); } };
  const canvas = element();
  canvas.getBoundingClientRect = () => ({ left: 0, top: 0, width, height: 800 });
  canvas.getContext = () => context;
  const documentRef = eventTarget({ hidden: false, getElementById: (id) => id === 'technical-canvas' ? canvas : null });
  const windowRef = eventTarget({ devicePixelRatio: 2, innerHeight: 800, innerWidth: width, cancelAnimationFrame: (id) => animationFrames.delete(id), clearTimeout: (id) => timers.delete(id), matchMedia(query) { return { matches: query.includes('prefers-reduced-motion') ? false : finePointer }; }, requestAnimationFrame(callback) { const id = ++frameId; animationFrames.set(id, callback); return id; }, setTimeout(callback, delay) { const id = ++timerId; timers.set(id, { callback, delay }); return id; } });
  return { animationFrames, canvas, context, documentRef, timers, windowRef, runFrame(time = 16) { const [id, callback] = animationFrames.entries().next().value; animationFrames.delete(id); callback(time); }, runTimer() { const [id, timer] = timers.entries().next().value; timers.delete(id); timer.callback(); return timer.delay; } };
}

test('page presents the developer title and focus on AI', () => {
  const html = read('index.html');
  assert.match(html, /<title>Fernando Felippe \| Desenvolvedor<\/title>/);
  assert.match(html, /INTELIGÊNCIA ARTIFICIAL\s*•\s*ENGENHARIA DE SOFTWARE/);
  assert.match(html, /<h1[^>]*>\s*Fernando Felippe\s*<\/h1>/);
  assert.match(html, /Python\s*•\s*LLMs\s*•\s*RAG\s*•\s*Agentes de IA\s*•\s*APIs\s*•\s*SQL/);
  assert.match(html, /resolve problemas/);
  assert.match(html, /gera impacto/);
  assert.equal((html.match(/<h1\b/gi) ?? []).length, 1);
});

test('navigation exposes five sections and a required relative CV', () => {
  const html = read('index.html');
  for (const id of ['hero', 'about', 'skills', 'projects', 'contact']) {
    assert.match(html, new RegExp(`<section id="${id}"`));
    assert.match(html, new RegExp(`href="#${id}"`));
  }
  assert.doesNotMatch(html, /href="#process"|<section id="process"/);
  assert.match(html, /href="docs\/Fernando-Felippe-CV\.pdf\?v=[a-f0-9]+"[^>]*download/);
  assert.doesNotMatch(html, /Fernando-Felippe-CV\.pdf[^"]*"[^>]*data-optional-file/);
  assert.doesNotMatch(html, /(?:href|src)="\/(?!\/)/);
});

test('about preserves the portrait and accurately frames specialization', () => {
  const html = read('index.html');
  assert.match(html, /src="images\/Foto\.jpg"[^>]+alt="Fernando Felippe, desenvolvedor de software"/);
  assert.match(html, /construindo minha especialização/);
  for (const pillar of ['INTELIGÊNCIA ARTIFICIAL', 'DESENVOLVIMENTO DE SOFTWARE', 'DADOS']) assert.match(html, new RegExp(pillar));
});

test('desktop and mobile open the CV preview with a separate PDF download', () => {
  const html = read('index.html');
  assert.equal((html.match(/data-open-cv\b/g) ?? []).length, 2);
  const dialog = html.match(/<dialog id="cv-dialog"[\s\S]*?<\/dialog>/)?.[0] ?? '';
  const revision = createHash('sha256').update(readFileSync(resolve(projectRoot, 'docs/Fernando-Felippe-CV.pdf'))).digest('hex').slice(0, 12);
  assert.match(dialog, /aria-labelledby="cv-title"/);
  assert.equal(html.split(`href="docs/Fernando-Felippe-CV.pdf?v=${revision}"`).length - 1, 3);
  assert.match(dialog, /download="Fernando-Felippe-CV\.pdf">Baixar CV/);
  assert.match(dialog, /method="dialog"/);
  assert.match(dialog, /data-cv-pages/);
  assert.ok(dialog.includes(`src="docs/Fernando-Felippe-CV.svg?v=${revision}"`));
  assert.match(dialog, /alt="[^"]*StudyFlow/);
  assert.equal(existsSync(resolve(projectRoot, 'docs/Fernando-Felippe-CV.svg')), true);
});

test('skills expose focus areas without proficiency claims', () => {
  const html = read('index.html');
  for (const group of ['AI ENGINEERING', 'BACKEND &amp; APIs', 'DADOS', 'SOFTWARE ENGINEERING']) assert.match(html, new RegExp(group));
  for (const skill of ['Python', 'LLMs', 'RAG', 'Agentes de IA', 'APIs', 'SQL', 'Git / GitHub', 'JavaScript', 'TypeScript', 'Node.js', 'HTML', 'CSS', 'React']) assert.match(html, new RegExp(`>${skill.replace('.', '\\.')}<`));
  assert.doesNotMatch(html, /\b(?:expert|avançado|90%)\b/i);
});

test('projects presents EuropaTrack with its screenshot and public repository', () => {
  const html = read('index.html');
  const projects = html.match(/<section id="projects"[\s\S]*?<\/section>/)?.[0] ?? '';
  assert.match(projects, /<h3[^>]*>EuropaTrack<\/h3>/);
  assert.match(projects, /src="images\/europatrack\.png"[^>]+alt="[^"]+"/);
  assert.match(projects, /href="https:\/\/github\.com\/FernandoFelippeTech\/EuropaTrack"/);
  assert.doesNotMatch(projects, /em breve/i);
  assert.doesNotMatch(html, /Lexora|Talentos Barbearia|<section id="process"/);
});

test('projects presents StudyFlow with its dashboard preview and public repository', () => {
  const html = read('index.html');
  const projects = html.match(/<section id="projects"[\s\S]*?<\/section>/)?.[0] ?? '';
  const card = [...projects.matchAll(/<article\b[^>]*>[\s\S]*?<\/article>/g)]
    .find(([content]) => content.includes('<h3>StudyFlow</h3>'))?.[0] ?? '';
  assert.match(card, /src="images\/studyflow\.png"[^>]+alt="[^"]+"/);
  assert.match(card, /href="https:\/\/github\.com\/FernandoFelippeTech\/StudyFlow"/);
  assert.match(card, /data-terminal-text="Python · FastAPI · React · SQLite · FSRS"/);
  assert.match(card, /Captura com dados de demonstração/);
  assert.equal(existsSync(resolve(projectRoot, 'images/studyflow.png')), true);
});

test('verified contact channels and footer positioning remain', () => {
  const html = read('index.html');
  for (const href of ['mailto:fernandofelippe2026@gmail.com', 'https://www.linkedin.com/in/fernando-felippe', 'https://github.com/FernandoFelippeTech', 'https://wa.me/5517991993731']) assert.ok(html.includes(`href="${href}"`));
  assert.match(html, /<strong>Fernando Felippe<\/strong>\s*<small[^>]*>Desenvolvedor<\/small>/);
});

test('progressive enhancement and accessibility hooks remain', () => {
  const html = read('index.html');
  assert.match(html, /class="skip-link"[^>]+href="#main-content"/);
  assert.match(html, /class="menu-toggle"[^>]+aria-expanded="false"[^>]+aria-controls="mobile-menu"/);
  assert.match(html, /id="technical-canvas"\s+aria-hidden="true"/);
  assert.ok((html.match(/data-reveal/g) ?? []).length >= 8);
  for (const link of html.match(/<a\b[^>]*target="_blank"[^>]*>/g) ?? []) assert.match(link, /rel="noopener noreferrer"/);
});

test('styles remain modular and responsive', () => {
  const files = ['base', 'components', 'sections', 'motion', 'responsive', 'projects', 'scene-motion', 'effects'];
  const imports = [...read('css/style.css').matchAll(/@import url\("\.\/(.+?)\.css\?v=[a-f0-9]{12}"\);/g)];
  assert.deepEqual(imports.map(match => match[1]), files);
  const css = files.map((file) => read(`css/${file}.css`)).join('\n');
  for (const bp of ['960px', '720px', '480px']) assert.match(css, new RegExp(`max-width:\\s*${bp}`));
  assert.match(css, /min-height:\s*(?:44|48)px/);
  assert.match(css, /overflow-x:\s*(?:clip|hidden)/);
});

test('navigation keeps mobile state, label, and focus synchronized', async () => {
  const { initNavigation } = await import('../js/navigation.js');
  const toggle = element({ 'aria-expanded': 'false' });
  const menu = element();
  const link = element({ href: '#projects' });
  const doc = eventTarget({ querySelector: (selector) => selector === '.menu-toggle' ? toggle : menu, querySelectorAll: (selector) => selector === '.mobile-link' ? [link] : [] });
  const cleanup = initNavigation(doc, {});
  toggle.emit('click');
  assert.equal(menu.classList.contains('is-open'), true);
  assert.equal(toggle.getAttribute('aria-expanded'), 'true');
  doc.emit('keydown', { key: 'Escape', target: { closest: (selector) => selector === 'dialog[open]' ? {} : null } });
  assert.equal(menu.classList.contains('is-open'), true);
  doc.emit('keydown', { key: 'Escape' });
  assert.equal(menu.classList.contains('is-open'), false);
  assert.equal(toggle.getAttribute('aria-label'), 'Abrir menu');
  assert.equal(toggle.focusCount, 1);
  cleanup();
});

test('intro draws, holds, then fades with an independent safety timeout', () => {
  const html = read('index.html');
  const css = read('css/motion.css');
  assert.match(html, /<svg class="preloader-mark"/);
  assert.match(css, /ff-trace 700ms/);
  assert.match(css, /intro-exit 300ms ease 2100ms/);
  assert.match(html, /setTimeout\(finishIntro, 3500\)/);
});

test('public page offers the portfolio actions without motion configuration', () => {
  const html = read('index.html');
  assert.doesNotMatch(html, /motion-options|portfolio-motion|href="\?animacoes=/);
});

test('intro waits for a visible tab and releases the hero even if animationend is lost', () => {
  const html = read('index.html');
  const script = html.match(/id="preloader"[\s\S]*?<script>([\s\S]*?)<\/script>/)[1];
  const intro = element();
  const root = element();
  const doc = eventTarget({ hidden: true, documentElement: root, getElementById: () => intro });
  const motion = eventTarget({ matches: false });
  let timeout;
  runInNewContext(script, {
    document: doc, window: { matchMedia: () => motion },
    setTimeout(callback, delay) { timeout = { callback, delay }; return 1; }, clearTimeout() {},
  });
  assert.equal(timeout, undefined);
  doc.hidden = false;
  doc.emit('visibilitychange');
  assert.equal(intro.hidden, false);
  assert.ok(root.classList.contains('intro-active'));
  assert.equal(timeout.delay, 3500);
  timeout.callback();
  assert.equal(intro.hidden, true);
  assert.equal(root.classList.contains('intro-active'), false);
});

test('reduced motion draws the canvas once and only redraws on viewport changes', async () => {
  const { initTechnicalCanvas } = await import('../js/technical-canvas.js');
  const fixture = canvasFixture();
  fixture.windowRef.matchMedia = () => ({ matches: true });
  const cleanup = initTechnicalCanvas(fixture.documentRef, fixture.windowRef);
  assert.ok(fixture.animationFrames.size > 0);
  fixture.runFrame();
  assert.equal(fixture.animationFrames.size, 0);
  fixture.windowRef.emit('scroll');
  assert.equal(fixture.animationFrames.size, 1);
  fixture.runFrame();
  assert.equal(fixture.animationFrames.size, 0);
  cleanup();
});

test('canvas pixel ratio remains bounded', async () => {
  const { getCanvasProfile } = await import('../js/technical-canvas.js');
  assert.deepEqual(getCanvasProfile(3), { pixelRatio: 1.5 });
  assert.deepEqual(getCanvasProfile(1), { pixelRatio: 1 });
});

test('card lighting targets new system cards only on fine pointers', async () => {
  const { initCardLighting } = await import('../js/main.js');
  const card = element();
  const values = new Map();
  card.getBoundingClientRect = () => ({ left: 100, top: 50, width: 200, height: 100 });
  card.style = { setProperty: (name, value) => values.set(name, value) };
  const cleanup = initCardLighting({ querySelectorAll: (selector) => selector === '.system-card' ? [card] : [] }, { matchMedia: () => ({ matches: true }) });
  card.emit('pointermove', { currentTarget: card, pointerType: 'mouse', clientX: 150, clientY: 75 });
  assert.equal(values.get('--pointer-x'), '25.00%');
  cleanup();
});

test('validator rejects an absent required CV', async () => {
  const { validateLocalLinks } = await import('../scripts/check-local-links.mjs');
  const fixtureRoot = await mkdtemp(resolve(tmpdir(), 'portfolio-required-cv-'));
  try {
    assert.deepEqual(
      validateLocalLinks('<a href="docs/Fernando-Felippe-CV.pdf" download>CV</a>', fixtureRoot),
      ['Missing local file: docs/Fernando-Felippe-CV.pdf'],
    );
  } finally {
    await rm(fixtureRoot, { recursive: true, force: true });
  }
});

test('all current index references resolve', async () => {
  const { validateLocalLinks } = await import('../scripts/check-local-links.mjs');
  assert.deepEqual(validateLocalLinks(read('index.html'), projectRoot), []);
});

test('hero reserves space for the featured projects without the code panel or legacy actions', () => {
  const html = read('index.html');
  const hero = html.match(/<section id="hero"[\s\S]*?<\/section>/)?.[0] ?? '';
  assert.match(hero, /<h2[^>]*id="featured-projects-heading">Meus projetos<\/h2>\s*<div data-project-carousel aria-labelledby="featured-projects-heading"/);
  assert.match(hero, /href="#projects">Ver todos os projetos/);
  assert.doesNotMatch(hero, /solution\.py|code-system|Ver projetos<|Entrar em contato|&gt;_/);
  assert.match(html, /id="europatrack"[^>]*data-featured="/);
  assert.match(html, /id="studyflow"[^>]*data-featured="/);
});

test('project demo scenes reference distinct local WebP images without preloading them', () => {
  const html = read('index.html');
  for (const [id, count] of [['europatrack', 2], ['studyflow', 3]]) {
    const card = html.match(new RegExp(`<article id="${id}"[\\s\\S]*?</article>`))?.[0] ?? '';
    const cover = readFileSync(resolve(projectRoot, `images/${id}.webp`));
    assert.ok(card.includes(`srcset="images/${id}.webp" type="image/webp"`));
    assert.ok(cover.length < readFileSync(resolve(projectRoot, `images/${id}.png`)).length);
    const scenes = card.match(/<ol hidden data-demo-scenes[\s\S]*?<\/ol>/)?.[0] ?? '';
    const files = [...scenes.matchAll(/data-image="(images\/demos\/[^"]+\.webp)"[^>]*>[^<]+/g)].map((match) => match[1]);
    assert.equal(new Set(files).size, count);
    for (const file of files) {
      const bytes = readFileSync(resolve(projectRoot, file));
      assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
      assert.doesNotMatch(html, new RegExp(`(?:src|href)="${file}"`));
    }
  }
});

test('about uses compact unnumbered summaries while preserving skills cards', () => {
  const html = read('index.html');
  const about = html.match(/<section id="about"[\s\S]*?<\/section>/)?.[0] ?? '';
  assert.match(about, /class="about-summary"/);
  assert.equal((about.match(/class="summary-item"/g) ?? []).length, 3);
  assert.doesNotMatch(about, /<article[^>]+class="pillar|<span>0[123]<\/span>/);
  for (const group of ['AI ENGINEERING', 'BACKEND &amp; APIs', 'DADOS', 'SOFTWARE ENGINEERING']) assert.match(html, new RegExp(group));
});

test('about lists the degree in progress without inventing dates or certificates', () => {
  const html = read('index.html');
  const about = html.match(/<section id="about"[\s\S]*?<\/section>/)?.[0] ?? '';
  const education = about.match(/<div class="about-fact about-education"[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/)?.[0] ?? '';
  assert.match(education, /data-i18n="about.education">FORMAÇÃO ACADÊMICA</);
  assert.match(education, />Tecnólogo em Análise e Desenvolvimento de Sistemas</);
  assert.match(education, /UNIRP · Centro Universitário de Rio Preto/);
  assert.match(education, /4 de 5 semestres concluídos · conclusão prevista em julho de 2027/);
  assert.equal((education.match(/<li class="is-done">/g) ?? []).length, 4);
  assert.equal((education.match(/<li>/g) ?? []).length, 1);
  assert.match(education, /class="education-progress" aria-hidden="true"/);
  assert.doesNotMatch(about, /certifica/i);
});

test('each project explains what was learned as a fourth detail block', () => {
  const html = read('index.html');
  const projects = html.match(/<section id="projects"[\s\S]*?<\/section>/)?.[0] ?? '';
  const cards = [...projects.matchAll(/<article\b[^>]*>[\s\S]*?<\/article>/g)].map(([card]) => card);
  assert.equal(cards.length, 2);
  for (const card of cards) {
    const blocks = card.match(/class="detail-block[^"]*"/g) ?? [];
    assert.equal(blocks.length, 4);
    assert.match(blocks[3], /detail-learned/);
    const learned = card.match(/<div class="detail-block detail-learned">[\s\S]*?<\/ul>/)?.[0] ?? '';
    assert.match(learned, /data-i18n="projects.learned">O que aprendi</);
    assert.equal((learned.match(/<li data-i18n="(?:europa|study)\.l\d">/g) ?? []).length, 3);
  }
});

test('about tells where Fernando lives, what he looks for and his current job', () => {
  const html = read('index.html');
  const hero = html.match(/<section id="hero"[\s\S]*?<\/section>/)?.[0] ?? '';
  const about = html.match(/<section id="about"[\s\S]*?<\/section>/)?.[0] ?? '';
  assert.match(hero, /class="hero-location"[\s\S]*?Região de São José do Rio Preto – SP/);
  assert.doesNotMatch(html + read('js/i18n.js'), /Guapia/);
  assert.equal((about.match(/<div class="about-copy"[\s\S]*?<\/div>/)?.[0].match(/<p\b/g) ?? []).length, 2);
  assert.match(about, /class="about-availability"[\s\S]*?Busco oportunidades em desenvolvimento de software e IA\.[\s\S]*?Moro na região de São José do Rio Preto – SP e aceito vagas remotas, presenciais e híbridas/);
  const job = about.match(/<div class="about-fact about-experience"[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/)?.[0] ?? '';
  assert.match(job, />Assistente Técnico</);
  assert.match(job, />VS Solutions Automação Comercial</);
  assert.match(job, />mai\/2026 – atual</);
  assert.ok(about.indexOf('about-experience') < about.indexOf('about-education'));
});

test('only the skill without a published project is marked as being studied', () => {
  const skills = read('index.html').match(/<section id="skills"[\s\S]*?<\/section>/)?.[0] ?? '';
  const learning = [...skills.matchAll(/<li class="is-learning"[^>]*>([^<]+)<\/li>/g)].map((match) => match[1]);
  assert.deepEqual(learning, ['Agentes de IA']);
  assert.match(skills, /data-note="em estudo" data-i18n-attr="data-note:skills.learning"/);
});

test('fonts are served by the site itself, with their licenses', () => {
  const html = read('index.html');
  assert.doesNotMatch(html, /fonts\.googleapis|fonts\.gstatic/);
  const faces = [...read('css/base.css').matchAll(/url\('\.\.\/(fonts\/[^']+\.woff2)'\)/g)].map((match) => match[1]);
  assert.equal(faces.length, 6);
  for (const file of [...faces, 'fonts/OFL-SpaceGrotesk.txt', 'fonts/OFL-IBMPlexMono.txt']) assert.ok(existsSync(resolve(projectRoot, file)), file);
  for (const [, file] of html.matchAll(/rel="preload" href="([^"]+)" as="font"/g)) assert.ok(faces.includes(file), file);
});

test('search engines get a Person record, a sitemap and a 404 page', () => {
  const html = read('index.html');
  const person = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1] ?? '{}');
  assert.equal(person['@type'], 'Person');
  assert.equal(person.email, 'mailto:fernandofelippe2026@gmail.com');
  assert.deepEqual(person.address, { '@type': 'PostalAddress', addressRegion: 'SP', addressCountry: 'BR' });
  assert.match(read('sitemap.xml'), /<loc>https:\/\/fernandofelippetech\.github\.io\/fernando-felippe\/<\/loc>/);
  // Google Search Console ownership: removing this file drops the verification.
  assert.equal(read('googlee60fd6732ac0e148.html'), 'google-site-verification: googlee60fd6732ac0e148.html');
  assert.match(html, /<meta name="google-site-verification" content="stJZWIWxnEzjqPDMuBrq7g9u6JYnHBWS3KBGAqznke8">/);
  const notFound = read('404.html');
  assert.match(notFound, /href="\/fernando-felippe\/"/);
  assert.doesNotMatch(notFound, /(?:href|src|url\()["(]?(?!\/fernando-felippe\/|#|https?:)[a-z]/i);
});

test('contact and footer use accessible inline SVG social links without icon libraries', () => {
  const html = read('index.html');
  const contact = html.match(/<section id="contact"[\s\S]*?<\/section>/)?.[0] ?? '';
  for (const label of ['Enviar e-mail', 'LinkedIn', 'GitHub', 'WhatsApp']) {
    assert.match(contact, new RegExp(`aria-label="${label}"`));
  }
  assert.ok((contact.match(/<svg\b/g) ?? []).length >= 4);
  assert.ok((html.match(/<svg\b/g) ?? []).length >= 6);
  assert.doesNotMatch(html, /font-awesome|fontawesome|bootstrap-icons|cdnjs/i);
});

test('pointer effects keep the system cursor and leave buttons in place', () => {
  const effects = read('js/effects.js');
  const css = read('css/effects.css');
  assert.doesNotMatch(effects + css, /cursor-ring|magnetic/i);
  assert.match(effects, /--glow-x/);
});

test('the section rail stays hidden while the hero is in view', () => {
  const effects = read('js/effects.js');
  assert.match(effects, /className = 'section-rail is-at-top'/);
  assert.match(effects, /toggle\('is-at-top', best === 0\)/);
  assert.match(read('css/effects.css'), /\.section-rail\.is-at-top \{[^}]*opacity: 0/);
});

test('no text is set below 12px', () => {
  const files = ['base', 'components', 'sections', 'motion', 'responsive', 'projects', 'scene-motion', 'effects'];
  const small = files.flatMap((file) => [...read(`css/${file}.css`).matchAll(/font(?:-size)?:[^;}]*/g)]
    .flatMap(([declaration]) => [...declaration.matchAll(/(?<![\d.])(0?\.\d+)rem/g)].map(([, value]) => Number(value)))
    .filter((value) => value < .75).map((value) => `${file}: ${value}rem`));
  assert.deepEqual(small, []);
});

test('skill chips keep neutral borders and mark linked skills with amber only', () => {
  const sections = read('css/sections.css');
  const effects = read('css/effects.css');
  assert.match(sections, /\.skill-group li::before\{[^}]*color:var\(--color-text-muted\)/);
  assert.doesNotMatch(effects, /li\.has-project \{[^}]*border-color:/);
  assert.match(effects, /li\.has-project::before \{ color: var\(--color-accent\); \}/);
});

test('on phones the project screenshot comes before the text and carousel arrows leave the card', () => {
  assert.match(read('css/responsive.css'), /\.project-card \.project-preview \{ order: -1; \}/);
  assert.match(read('css/projects.css'), /\.featured-nav \{ position: absolute; grid-area: auto; inset-block-start: 100%; \}/);
});

test('contact shows the e-mail, labels each channel and offers a copy button', async () => {
  const html = read('index.html');
  const contact = html.match(/<section id="contact"[\s\S]*?<\/section>/)?.[0] ?? '';
  assert.match(contact, /<a href="mailto:fernandofelippe2026@gmail\.com">fernandofelippe2026@gmail\.com<\/a>/);
  assert.match(contact, /<button class="copy-email" type="button" data-copy-email="fernandofelippe2026@gmail\.com"[^>]*hidden>Copiar<\/button>/);
  for (const label of ['E-mail', 'LinkedIn', 'GitHub', 'WhatsApp']) assert.match(contact, new RegExp(`<span[^>]*>${label}</span></a>`));

  const { initCopyEmail } = await import('../js/main.js');
  let copied;
  let click;
  const button = { hidden: true, textContent: 'Copiar', dataset: { copyEmail: 'fernandofelippe2026@gmail.com' }, classList: { values: new Set(), add(name) { this.values.add(name); }, remove(name) { this.values.delete(name); } }, addEventListener: (type, handler) => { click = handler; } };
  const status = { textContent: '' };
  const doc = { querySelector: (selector) => selector === '[data-copy-email]' ? button : status };
  initCopyEmail(doc, {});
  assert.equal(button.hidden, true);
  initCopyEmail(doc, { clipboard: { writeText: async (text) => { copied = text; } } });
  assert.equal(button.hidden, false);
  await click();
  assert.equal(copied, 'fernandofelippe2026@gmail.com');
  assert.equal(button.textContent, 'Copiado');
  assert.equal(status.textContent, 'E-mail copiado.');
});

test('project terminal module is present as a separate responsibility', () => {
  assert.equal(existsSync(resolve(projectRoot, 'js/project-terminal.js')), true);
  assert.match(read('js/main.js'), /from ['"]\.\/project-terminal\.js\?v=[a-f0-9]{12}['"]/);
});

test('project terminal types once after entering the viewport', async () => {
  const { initProjectTerminal } = await import('../js/project-terminal.js');
  const output = element();
  output.textContent = 'initial';
  const cursor = element();
  const terminal = element();
  terminal.getAttribute = (name) => name === 'data-terminal-text' ? '// novos projetos' : null;
  terminal.querySelector = (selector) => selector === '[data-terminal-output]' ? output : cursor;
  const timers = [];
  let observerCallback;
  let unobserveCount = 0;
  class Observer {
    constructor(callback) { observerCallback = callback; }
    observe() {}
    unobserve() { unobserveCount += 1; }
    disconnect() {}
  }
  const win = {
    IntersectionObserver: Observer,
    matchMedia: () => ({ matches: false }),
    setTimeout(callback) { timers.push(callback); return timers.length; },
    clearTimeout() {},
  };
  const cleanup = initProjectTerminal({ querySelectorAll: () => [terminal] }, win, { stepMs: 1 });
  assert.equal(output.textContent, '');
  observerCallback([{ target: terminal, isIntersecting: true }]);
  while (timers.length) timers.shift()();
  assert.equal(output.textContent, '// novos projetos');
  assert.equal(cursor.hidden, false);
  assert.equal(unobserveCount, 1);
  observerCallback([{ target: terminal, isIntersecting: true }]);
  assert.equal(timers.length, 0);
  cleanup();
});

test('each project terminal reveals immediately without an intersection observer', async () => {
  const { initProjectTerminal } = await import('../js/project-terminal.js');
  const labels = ['React · Node.js', 'FastAPI · FSRS'];
  const projects = labels.map((label) => {
    const output = element();
    const cursor = element();
    const terminal = element();
    terminal.getAttribute = () => label;
    terminal.querySelector = (selector) => selector === '[data-terminal-output]' ? output : cursor;
    return { output, cursor, terminal };
  });
  initProjectTerminal({ querySelectorAll: () => projects.map(({ terminal }) => terminal) }, {});
  assert.deepEqual(projects.map(({ output }) => output.textContent), labels);
  assert.ok(projects.every(({ cursor }) => cursor.hidden === false));
});

test('skills cards keep the exact approved content in compact technical compositions', () => {
  const html = read('index.html');
  const skills = html.match(/<section id="skills"[\s\S]*?<\/section>/)?.[0] ?? '';
  const expected = new Map([
    ['AI ENGINEERING', ['Python', 'LLMs', 'RAG', 'Agentes de IA']],
    ['BACKEND &amp; APIs', ['APIs', 'Python', 'Node.js', 'JavaScript']],
    ['DADOS', ['SQL', 'SQL Server', 'Modelagem de dados', 'Integração de dados']],
    ['SOFTWARE ENGINEERING', ['Git / GitHub', 'TypeScript', 'HTML', 'CSS', 'React']],
  ]);
  assert.equal((skills.match(/class="skill-group system-card/g) ?? []).length, 4);
  assert.equal((skills.match(/class="skill-icon"/g) ?? []).length, 4);
  assert.equal((skills.match(/class="skill-microgrid/g) ?? []).length, 4);
  assert.equal((skills.match(/<svg\b[^>]*aria-hidden="true"/g) ?? []).length, 4);
  for (const [category, items] of expected) {
    assert.match(skills, new RegExp(`>${category}<`));
    for (const item of items) assert.match(skills, new RegExp(`>${item.replace('.', '\\.')}<`));
  }
  const listedSkills = [...skills.matchAll(/<li[^>]*>([^<]+)<\/li>/g)].map((match) => match[1]);
  assert.deepEqual(listedSkills, [...expected.values()].flat());
});

test('the EuropaTrack stack is available with and without the typing enhancement', () => {
  const html = read('index.html');
  assert.match(html, /data-terminal-text="Python[^"]+FastAPI[^"]+React[^"]+SQLite"/);
  assert.match(html, /data-terminal-output>Python[^<]+FastAPI[^<]+React[^<]+SQLite</);
  assert.match(html, /data-terminal-cursor/);
  assert.match(read('js/main.js'), /initProjectTerminal\(\)/);
});

test('technical canvas draws, pauses, resizes, and cleans up safely', async () => {
  const { initTechnicalCanvas } = await import('../js/technical-canvas.js');
  const fixture = canvasFixture();
  const cleanup = initTechnicalCanvas(fixture.documentRef, fixture.windowRef, () => 0.5);
  fixture.runFrame();
  assert.equal(fixture.canvas.width, 1800);
  assert.ok(fixture.context.arcs > 0);
  assert.ok(fixture.context.strokeStyles.includes('rgba(161, 174, 188, 1)'));
  // Only the signal terrain is drawn: no node network and no links to the cursor.
  assert.ok(fixture.context.strokeStyles.every((color) => !/129, 136, 150|245, 166, 35, 0\.34/.test(color)));
  fixture.documentRef.hidden = true;
  fixture.documentRef.emit('visibilitychange');
  assert.equal(fixture.animationFrames.size, 0);
  fixture.documentRef.hidden = false;
  fixture.documentRef.emit('visibilitychange');
  fixture.windowRef.innerWidth = 600;
  fixture.windowRef.emit('resize');
  fixture.windowRef.emit('resize');
  assert.equal(fixture.timers.size, 1);
  assert.equal(fixture.runTimer(), 140);
  assert.equal(fixture.canvas.width, 900);
  cleanup();
  assert.equal(fixture.animationFrames.size, 0);
  assert.equal(fixture.documentRef.listenerCount('visibilitychange'), 0);
  assert.equal(fixture.windowRef.listenerCount('resize'), 0);
});

test('technical canvas tracks pointers only on fine devices', async () => {
  const { initTechnicalCanvas } = await import('../js/technical-canvas.js');
  const coarse = canvasFixture({ finePointer: false });
  const fine = canvasFixture({ finePointer: true });
  const cleanupCoarse = initTechnicalCanvas(coarse.documentRef, coarse.windowRef);
  const cleanupFine = initTechnicalCanvas(fine.documentRef, fine.windowRef);
  assert.equal(coarse.windowRef.listenerCount('pointermove'), 0);
  assert.equal(fine.windowRef.listenerCount('pointermove'), 1);
  cleanupCoarse();
  cleanupFine();
});

test('navigation initializes without controls and activates observed links', async () => {
  const { initNavigation } = await import('../js/navigation.js');
  assert.doesNotThrow(() => initNavigation({ querySelector: () => null }, {}));
  const toggle = element();
  const menu = element();
  const section = element(); section.id = 'projects';
  const desktop = element({ href: '#projects' });
  const mobile = element({ href: '#projects' });
  let observerCallback;
  class Observer { constructor(callback) { observerCallback = callback; } observe() {} disconnect() {} }
  const doc = eventTarget({ querySelector: (selector) => selector === '.menu-toggle' ? toggle : menu, querySelectorAll(selector) { if (selector === '.mobile-link') return [mobile]; if (selector === 'section[id]') return [section]; if (selector === '.nav-link, .mobile-link') return [desktop, mobile]; return []; } });
  initNavigation(doc, { IntersectionObserver: Observer });
  observerCallback([{ target: section, isIntersecting: true, intersectionRatio: 0.8 }]);
  assert.equal(desktop.classList.contains('is-active'), true);
  assert.equal(mobile.classList.contains('is-active'), true);
});

test('reveal fallback exposes content and observed content becomes visible', async () => {
  const { initReveal } = await import('../js/reveal.js');
  const fallbackTarget = element();
  const fallbackPreloader = element();
  const fallbackTimers = [];
  const fallbackDoc = { documentElement: element(), readyState: 'loading', getElementById: () => fallbackPreloader, querySelectorAll: () => [fallbackTarget] };
  initReveal(fallbackDoc, { matchMedia: () => ({ matches: false }), setTimeout(callback, delay) { fallbackTimers.push({ callback, delay }); return fallbackTimers.length; }, clearTimeout() {} });
  assert.equal(fallbackTarget.classList.contains('is-visible'), true);
  const observedTarget = element();
  let observerCallback;
  let unobserved;
  class Observer { constructor(callback) { observerCallback = callback; } observe() {} disconnect() {} unobserve(target) { unobserved = target; } }
  initReveal({ documentElement: element(), readyState: 'complete', getElementById: () => element(), querySelectorAll: () => [observedTarget] }, { IntersectionObserver: Observer, matchMedia: () => ({ matches: false }), setTimeout: () => 1, clearTimeout() {} });
  observerCallback([{ target: observedTarget, isIntersecting: true }]);
  assert.equal(observedTarget.classList.contains('is-visible'), true);
  assert.equal(unobserved, observedTarget);
});

test('local-link validator reports broken references and handles valid URL forms', async () => {
  const { validateLocalLinks } = await import('../scripts/check-local-links.mjs');
  const fixtureRoot = await mkdtemp(resolve(tmpdir(), 'portfolio-links-'));
  try {
    await writeFile(resolve(fixtureRoot, 'asset.js'), '');
    assert.deepEqual(validateLocalLinks('<main id="main"></main><a href="#missing">X</a><img src="missing.png">', fixtureRoot), ['Missing anchor: #missing', 'Missing local file: missing.png']);
    assert.deepEqual(validateLocalLinks('<main id=main></main><a href=#main>X</a><script src=asset.js?build=1#main></script><a href="https://example.com">Web</a><script src="//cdn.example.com/a.js"></script>', fixtureRoot), []);
    assert.deepEqual(validateLocalLinks('<main id="main"></main><script src="asset.js?build=1#missing"></script>', fixtureRoot), ['Missing anchor: #missing']);
  } finally {
    await rm(fixtureRoot, { recursive: true, force: true });
  }
});
