export function initProjectTerminal(
  documentRef = globalThis.document,
  windowRef = globalThis.window,
  { stepMs = 42 } = {},
) {
  const terminals = documentRef?.querySelectorAll?.('[data-terminal-text]') ?? [];
  if (!terminals.length) return undefined;
  const cleanups = Array.from(terminals, (terminal) => initTerminal(terminal, windowRef, stepMs));
  return () => cleanups.forEach((cleanup) => cleanup?.());
}

function initTerminal(terminal, windowRef, stepMs) {
  const output = terminal.querySelector?.('[data-terminal-output]');
  const cursor = terminal.querySelector?.('[data-terminal-cursor]');
  const text = terminal.getAttribute?.('data-terminal-text') ?? '';
  if (!output || !cursor) return undefined;

  const setTimer = windowRef?.setTimeout?.bind(windowRef) ?? globalThis.setTimeout;
  const clearTimer = windowRef?.clearTimeout?.bind(windowRef) ?? globalThis.clearTimeout;
  const reduced = windowRef?.matchMedia?.('(prefers-reduced-motion: reduce)');
  let observer;
  let timerId;
  let started = false;
  let index = 0;

  const revealComplete = () => {
    output.textContent = text;
    cursor.hidden = false;
  };

  const typeNext = () => {
    index += 1;
    output.textContent = text.slice(0, index);
    if (index >= text.length) {
      timerId = undefined;
      cursor.hidden = false;
      return;
    }
    timerId = setTimer(typeNext, stepMs);
  };

  const start = () => {
    if (started) return;
    started = true;
    terminal.closest?.('#projects')?.classList.add('is-typing');
    observer?.unobserve?.(terminal);
    if (!text) {
      revealComplete();
      return;
    }
    timerId = setTimer(typeNext, stepMs);
  };

  if (reduced?.matches || typeof windowRef?.IntersectionObserver !== 'function') {
    revealComplete();
    return () => revealComplete();
  }

  output.textContent = '';
  cursor.hidden = true;
  observer = new windowRef.IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) start();
  }, { threshold: 0.35 });
  observer.observe(terminal);

  const finish = () => {
    started = true;
    observer?.disconnect();
    if (timerId !== undefined) clearTimer(timerId);
    revealComplete();
  };
  const onMotionChange = () => { if (reduced.matches) finish(); };
  reduced?.addEventListener?.('change', onMotionChange);
  return () => {
    reduced?.removeEventListener?.('change', onMotionChange);
    finish();
  };
}
