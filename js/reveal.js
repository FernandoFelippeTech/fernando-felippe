export function initReveal(
  documentRef = globalThis.document,
  windowRef = globalThis.window,
) {
  if (!documentRef?.querySelectorAll) return undefined;

  const root = documentRef.documentElement;
  const targets = [...documentRef.querySelectorAll('[data-reveal]')];
  const sections = [...documentRef.querySelectorAll('main > section')];
  let observer;
  let sectionObserver;
  const syncVisibility = () => root?.classList.toggle('tab-hidden', !!documentRef.hidden);
  documentRef.addEventListener?.('visibilitychange', syncVisibility);
  syncVisibility();
  const revealAll = () => targets.forEach((target) => target.classList.add('is-visible'));

  root?.classList.add('reveal-enabled');

  if (typeof windowRef?.IntersectionObserver === 'function') {
    sectionObserver = new windowRef.IntersectionObserver(entries => {
      entries.forEach(({ target, isIntersecting }) => target.classList.toggle('in-view', isIntersecting));
    });
    sections.forEach(section => sectionObserver.observe(section));
    observer = new windowRef.IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        observer.unobserve?.(entry.target);
      }
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });
    targets.forEach((target) => observer.observe(target));
  } else {
    revealAll();
    sections.forEach(section => section.classList.add('in-view'));
  }

  return () => {
    observer?.disconnect();
    sectionObserver?.disconnect();
    documentRef.removeEventListener?.('visibilitychange', syncVisibility);
    revealAll();
  };
}
