import { initNavigation } from './navigation.js?v=f555d0879e78';
import { initReveal } from './reveal.js?v=a5d711ecc32d';
import { initTechnicalCanvas } from './technical-canvas.js?v=5f3681a6f7d1';
import { initProjectTerminal } from './project-terminal.js?v=9b76d1eb7ab3';
import { initProjectCarousel } from './project-carousel.js?v=3926e3954ff6';
import { initProjectShowcases } from './project-showcase.js?v=520e8b849165';
import { applyTranslations } from './i18n.js?v=0011993f7e93';
import { initSkillLinks } from './skill-links.js?v=542ff0e70f30';
import { initEffects } from './effects.js?v=43be840f0d2b';

function initCvDialog() {
  const dialog = document.getElementById('cv-dialog');
  if (typeof dialog?.showModal !== 'function') return;

  const pages = dialog.querySelector('[data-cv-pages]');
  document.querySelectorAll('[data-open-cv]').forEach((link) => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', dialog.id);
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (dialog.open) return;
      dialog.showModal();
      pages.scrollTop = 0;
    });
  });
}

export function initCardLighting(
  documentRef = globalThis.document,
  windowRef = globalThis.window,
) {
  const finePointer = windowRef?.matchMedia?.('(hover: hover) and (pointer: fine)').matches === true;
  if (!finePointer || !documentRef?.querySelectorAll) return undefined;

  const cards = [...documentRef.querySelectorAll('.system-card')];
  const handlePointerMove = (event) => {
    if (event.pointerType === 'touch') return;
    const card = event.currentTarget ?? event.target;
    const bounds = card.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((event.clientX - bounds.left) / bounds.width) * 100));
    const y = Math.min(100, Math.max(0, ((event.clientY - bounds.top) / bounds.height) * 100));

    card.style.setProperty('--pointer-x', `${x.toFixed(2)}%`);
    card.style.setProperty('--pointer-y', `${y.toFixed(2)}%`);
    card.style.setProperty('--tilt-x', `${((50 - y) * .09).toFixed(2)}deg`);
    card.style.setProperty('--tilt-y', `${((x - 50) * .12).toFixed(2)}deg`);
  };

  const resetTilt = ({ currentTarget }) => {
    for (const property of ['--pointer-x', '--pointer-y', '--tilt-x', '--tilt-y']) {
      currentTarget.style.removeProperty(property);
    }
  };
  cards.forEach((card) => {
    card.addEventListener('pointermove', handlePointerMove, { passive: true });
    card.addEventListener('pointerleave', resetTilt);
    card.addEventListener('pointercancel', resetTilt);
  });

  return () => {
    cards.forEach((card) => {
      card.removeEventListener('pointermove', handlePointerMove);
      card.removeEventListener('pointerleave', resetTilt);
      card.removeEventListener('pointercancel', resetTilt);
    });
  };
}

function initReadingProgress() {
  const root = document.documentElement;
  let frame;
  function update() {
    const distance = root.scrollHeight - root.clientHeight;
    const fraction = distance > 0 ? window.scrollY / distance : 0;
    root.style.setProperty('--reading-progress', String(Math.min(1, Math.max(0, fraction))));
    frame = undefined;
  }
  function schedule() {
    if (frame === undefined) frame = window.requestAnimationFrame(update);
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('pageshow', schedule);
  update();
}

if (typeof document !== 'undefined' && typeof window !== 'undefined') {
  applyTranslations();
  initSkillLinks();
  initEffects();
  initReadingProgress();
  initNavigation();
  initReveal();
  initTechnicalCanvas();
  initProjectTerminal();
  initCardLighting();
  initCvDialog();
  const projects = document.querySelectorAll('#projects .project-card[id]');
  initProjectCarousel(document.querySelector('[data-project-carousel]'), projects);
  initProjectShowcases(projects);
}
