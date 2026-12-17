// Progressive visual effects. Everything here is decorative: the page reads the same
// without JavaScript, and screen readers always get the original text.
const GLYPHS = '01<>/_#*+=[]{}';
const INTERACTIVE = 'a, button, [role="button"], .system-card, .showcase-toggle';
const MAGNETIC = '.button, .cv-link, .social-actions a, .featured-nav, .footer-social a';

const prefersReduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = () => matchMedia('(hover: hover) and (pointer: fine)').matches;

function srCopy(element) {
  const label = document.createElement('span');
  label.className = 'sr-only';
  label.textContent = element.textContent.replace(/\s+/g, ' ').trim();
  const visual = document.createElement('span');
  visual.className = 'split-visual';
  visual.setAttribute('aria-hidden', 'true');
  return { label, visual };
}

// Wraps words (and optionally letters) of text nodes, keeping <br> and inline wrappers.
function splitInto(source, target, counter, letters) {
  for (const node of source.childNodes) {
    if (node.nodeType === Node.TEXT_NODE) {
      for (const part of node.textContent.split(/(\s+)/)) {
        if (!part) continue;
        if (/^\s+$/.test(part)) { target.append(' '); continue; }
        const word = document.createElement('span');
        word.className = 'w';
        if (letters) {
          for (const char of part) {
            const letter = document.createElement('span');
            letter.className = 'ch';
            letter.style.setProperty('--i', counter.value++);
            letter.textContent = char;
            word.append(letter);
          }
        } else {
          const inner = document.createElement('i');
          inner.style.setProperty('--i', counter.value++);
          inner.textContent = part;
          word.append(inner);
        }
        target.append(word);
      }
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const clone = node.cloneNode(false);
      target.append(clone);
      splitInto(node, clone, counter, letters);
    }
  }
}

export function initSplitHeadings() {
  if (prefersReduced()) return;
  const targets = [
    ...document.querySelectorAll('.hero-copy h1'),
    ...document.querySelectorAll('.section-heading'),
  ];
  for (const heading of targets) {
    const letters = heading.matches('h1');
    const { label, visual } = srCopy(heading);
    splitInto(heading, visual, { value: 0 }, letters);
    heading.replaceChildren(label, visual);
    heading.classList.add('is-split');
  }
}

function scramble(visual, text, duration = 900) {
  const start = performance.now();
  const frame = (now) => {
    const progress = Math.min(1, (now - start) / duration);
    let output = '';
    for (let i = 0; i < text.length; i += 1) {
      const char = text[i];
      const settled = progress >= (i / text.length) * .85 + .15;
      output += settled || /[\s•·]/.test(char) ? char : GLYPHS[(Math.random() * GLYPHS.length) | 0];
    }
    visual.textContent = output;
    if (progress < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

export function initDecodeText() {
  if (prefersReduced() || typeof IntersectionObserver !== 'function') return;
  const items = [...document.querySelectorAll('.eyebrow, .featured-heading')];
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      const visual = entry.target.querySelector(':scope > .split-visual');
      if (visual) scramble(visual, entry.target.dataset.decode);
    }
  }, { threshold: .6 });
  for (const item of items) {
    const text = item.textContent.trim();
    const { label, visual } = srCopy(item);
    visual.textContent = text;
    item.dataset.decode = text;
    item.replaceChildren(label, visual);
    observer.observe(item);
  }
}

// Gives the outline icons a pathLength so CSS can trace them like the preloader monogram.
export function initIconTrace() {
  document.querySelectorAll('.summary-item svg, .about-education svg, .skill-icon svg').forEach((svg) => {
    svg.querySelectorAll('path, circle, ellipse, rect').forEach((shape) => shape.setAttribute('pathLength', '1'));
    svg.classList.add('is-traceable');
  });
}

export function initPointerEffects() {
  if (prefersReduced() || !finePointer()) return;
  const root = document.documentElement;
  root.classList.add('has-fine-pointer');

  const ring = document.createElement('div');
  ring.className = 'cursor-ring';
  ring.setAttribute('aria-hidden', 'true');
  document.body.append(ring);

  const target = { x: innerWidth / 2, y: innerHeight * .35 };
  const ringPos = { ...target };
  const glow = { ...target };
  let frame;
  let visible = false;

  const tick = () => {
    ringPos.x += (target.x - ringPos.x) * .22;
    ringPos.y += (target.y - ringPos.y) * .22;
    glow.x += (target.x - glow.x) * .06;
    glow.y += (target.y - glow.y) * .06;
    ring.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;
    root.style.setProperty('--glow-x', `${glow.x.toFixed(1)}px`);
    root.style.setProperty('--glow-y', `${glow.y.toFixed(1)}px`);
    const settled = Math.abs(target.x - glow.x) + Math.abs(target.y - glow.y) < .5;
    frame = settled ? undefined : requestAnimationFrame(tick);
  };
  const schedule = () => { frame ??= requestAnimationFrame(tick); };

  addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    target.x = event.clientX;
    target.y = event.clientY;
    if (!visible) {
      visible = true;
      ring.classList.add('is-visible');
    }
    ring.classList.toggle('is-hovering', !!event.target.closest?.(INTERACTIVE));
    schedule();
  }, { passive: true });
  document.addEventListener('pointerout', (event) => {
    if (event.relatedTarget) return;
    visible = false;
    ring.classList.remove('is-visible');
  });
  addEventListener('pointerdown', () => ring.classList.add('is-pressed'));
  addEventListener('pointerup', () => ring.classList.remove('is-pressed'));

  // Magnetic actions lean towards the cursor; `translate` composes with existing transforms.
  const bind = (element) => {
    if (element.dataset.magnetic) return;
    element.dataset.magnetic = 'true';
    element.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      const box = element.getBoundingClientRect();
      const dx = event.clientX - (box.left + box.width / 2);
      const dy = event.clientY - (box.top + box.height / 2);
      element.style.translate = `${(dx * .22).toFixed(1)}px ${(dy * .32).toFixed(1)}px`;
    });
    element.addEventListener('pointerleave', () => { element.style.translate = ''; });
  };
  document.querySelectorAll(MAGNETIC).forEach(bind);
  // The carousel arrows are created by another module; pick them up once they exist.
  new MutationObserver(() => document.querySelectorAll(MAGNETIC).forEach(bind))
    .observe(document.querySelector('[data-project-carousel]') ?? document.body, { childList: true, subtree: true });
}

export function initSectionRail() {
  const sections = [...document.querySelectorAll('main > section[id]')];
  if (!sections.length || typeof IntersectionObserver !== 'function') return;

  const rail = document.createElement('div');
  rail.className = 'section-rail';
  rail.setAttribute('aria-hidden', 'true');
  const counter = document.createElement('span');
  counter.className = 'rail-counter';
  const list = document.createElement('div');
  list.className = 'rail-ticks';
  const ticks = sections.map((section, index) => {
    const tick = document.createElement('span');
    tick.className = 'rail-tick';
    const name = document.querySelector(`.nav-link[href="#${section.id}"]`)?.textContent.trim() ?? section.id;
    tick.dataset.label = `${String(index + 1).padStart(2, '0')} ${name}`;
    tick.addEventListener('click', () => section.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth' }));
    list.append(tick);
    return tick;
  });
  rail.append(counter, list);
  document.body.append(rail);

  const ratios = new Map(sections.map((section) => [section, 0]));
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) ratios.set(entry.target, entry.isIntersecting ? entry.intersectionRatio : 0);
    let best = 0;
    sections.forEach((section, index) => { if (ratios.get(section) > ratios.get(sections[best])) best = index; });
    ticks.forEach((tick, index) => tick.classList.toggle('is-active', index === best));
    counter.textContent = `${String(best + 1).padStart(2, '0')} / ${String(sections.length).padStart(2, '0')}`;
  }, { rootMargin: '-35% 0px -35% 0px', threshold: [0, .01, .25, .5, .75, 1] });
  sections.forEach((section) => observer.observe(section));
}

export function initEffects() {
  initIconTrace();
  initSplitHeadings();
  initDecodeText();
  initPointerEffects();
  initSectionRail();
}
