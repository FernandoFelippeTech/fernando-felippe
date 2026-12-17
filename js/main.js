import { initNavigation } from './navigation.js?v=cce2c0df156a';
import { initReveal } from './reveal.js?v=a5d711ecc32d';
import { initTechnicalCanvas } from './technical-canvas.js?v=78c0821304ab';
import { initProjectTerminal } from './project-terminal.js?v=9b76d1eb7ab3';
import { initProjectCarousel } from './project-carousel.js?v=0a86b404486a';
import { initProjectShowcases } from './project-showcase.js?v=d551a2b98727';
import { applyTranslations, t } from './i18n.js?v=31b11a539dfb';
import { initSkillLinks } from './skill-links.js?v=b8488ebe6d67';
import { initEffects } from './effects.js?v=f5e5d1d05ce5';

// The copy button only appears where the Clipboard API exists; the mailto link always works.
export function initCopyEmail(documentRef = globalThis.document, navigatorRef = globalThis.navigator) {
  const button = documentRef?.querySelector?.('[data-copy-email]');
  if (!button || typeof navigatorRef?.clipboard?.writeText !== 'function') return;
  const status = documentRef.querySelector('[data-copy-status]');
  const label = button.textContent;
  let timer;
  button.hidden = false;
  button.addEventListener('click', async () => {
    try {
      await navigatorRef.clipboard.writeText(button.dataset.copyEmail);
    } catch {
      return;
    }
    button.textContent = t('js.copied');
    button.classList.add('is-copied');
    if (status) status.textContent = t('js.copiedStatus');
    clearTimeout(timer);
    timer = setTimeout(() => {
      button.textContent = label;
      button.classList.remove('is-copied');
      if (status) status.textContent = '';
    }, 2200);
  });
}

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
  initCopyEmail();
  const projects = document.querySelectorAll('#projects .project-card[id]');
  initProjectCarousel(document.querySelector('[data-project-carousel]'), projects);
  initProjectShowcases(projects);
}
