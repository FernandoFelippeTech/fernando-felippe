const AUTO_INTERVAL = 5000;
const MANUAL_INTERVAL = 8000;

export function initProjectCarousel(root, projects) {
  const featured = [...projects].filter((project) => project.hasAttribute('data-featured'));
  if (!root || !featured.length) return;

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const stage = document.createElement('div');
  stage.className = 'featured-stage';
  root.setAttribute('role', 'region');
  root.setAttribute('aria-roledescription', 'carrossel');
  root.setAttribute('aria-label', 'Projetos em destaque');

  const slides = featured.map((project) => {
    const name = project.querySelector('h3').textContent;
    const slide = document.createElement('a');
    slide.className = 'featured-card';
    slide.href = '#' + project.id;
    slide.setAttribute('aria-label', 'Conhecer ' + name);

    const cover = project.querySelector('.project-preview img');
    const media = (cover.closest('picture') ?? cover).cloneNode(true);
    const image = media.matches('img') ? media : media.querySelector('img');
    image.alt = '';
    image.removeAttribute('loading');
    image.decoding = 'async';
    const copy = document.createElement('div');
    copy.className = 'featured-copy';
    const title = document.createElement('strong');
    title.textContent = name;
    const description = document.createElement('span');
    description.id = project.id + '-featured-description';
    description.textContent = project.dataset.featured;
    slide.setAttribute('aria-describedby', description.id);
    const arrow = document.createElement('span');
    arrow.className = 'featured-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '↗';
    copy.append(title, description, arrow);
    slide.append(media, copy);
    stage.append(slide);
    return { name, slide };
  });

  root.append(stage);
  root.hidden = false;
  let index = 0;
  let timer;
  let visible = false;
  let hovered = false;
  let paused = false;
  let gesture;
  let suppressClickUntil = 0;
  let resumeAt = 0;
  let transition = [];

  const controls = document.createElement('div');
  controls.className = 'featured-controls';
  const status = document.createElement('span');
  status.className = 'project-sr-only';
  status.setAttribute('aria-live', 'polite');

  function button(label, glyph, handler, container = controls) {
    const control = document.createElement('button');
    control.type = 'button';
    control.setAttribute('aria-label', label);
    control.textContent = glyph;
    control.addEventListener('click', handler);
    container.append(control);
    return control;
  }

  function schedule() {
    clearTimeout(timer);
    stage.classList.toggle('has-ambient-motion', visible && !paused && !motion.matches && !document.hidden);
    if (slides.length < 2 || paused || motion.matches || !visible || document.hidden ||
        hovered || gesture || root.contains(document.activeElement)) return;
    timer = setTimeout(() => select(index + 1), Math.max(AUTO_INTERVAL, resumeAt - Date.now()));
  }

  function select(next, manual = false) {
    const previous = slides[index].slide;
    const direction = Math.sign(next - index);
    index = (next + slides.length) % slides.length;
    const current = slides[index].slide;
    if (previous !== current) transition.forEach((animation) => animation.cancel());
    slides.forEach(({ slide }, position) => {
      const distance = (position - index + slides.length) % slides.length;
      const active = distance === 0;
      slide.dataset.position = active ? 'front' : distance === 1 ? 'next' :
        distance === slides.length - 1 ? 'previous' : 'hidden';
      slide.tabIndex = active ? 0 : -1;
      slide.setAttribute('aria-hidden', String(!active));
      indicators[position]?.setAttribute('aria-current', String(active));
    });
    if (previous !== current && !motion.matches && current.animate) {
      const rest = getComputedStyle(previous);
      const timing = { duration: 720, easing: 'cubic-bezier(.22, 1, .36, 1)' };
      transition = [
        previous.animate([
          { transform: 'none', opacity: 1 },
          { transform: `translate3d(${-direction * 17}%, 3%, -48px) rotateY(${direction * 12}deg) scale(.91)`, opacity: .55, offset: .5 },
          { transform: rest.transform, opacity: rest.opacity },
        ], timing),
        current.animate([
          { transform: `translate3d(${direction * 14}%, 4%, -64px) rotateY(${-direction * 15}deg) scale(.88)`, opacity: .45 },
          { transform: 'translate3d(0, -1%, 0) scale(1.014)', opacity: 1, offset: .76 },
          { transform: 'none', opacity: 1 },
        ], timing),
      ];
    }
    if (previous !== current && document.activeElement === previous) {
      current.focus({ preventScroll: true });
    }
    if (manual) {
      resumeAt = Date.now() + MANUAL_INTERVAL;
      status.textContent = slides[index].name + ', projeto ' + (index + 1) + ' de ' + slides.length;
    }
    schedule();
  }

  const indicators = [];
  if (slides.length > 1) {
    stage.classList.add('has-navigation');
    button('Projeto anterior', '', () => select(index - 1, true), stage).className = 'featured-nav featured-nav-previous';
    slides.forEach(({ name }, position) => {
      const dot = button('Mostrar ' + name, '', () => select(position, true));
      dot.className = 'featured-dot';
      indicators.push(dot);
    });
    button('Próximo projeto', '', () => select(index + 1, true), stage).className = 'featured-nav featured-nav-next';
    const pauseButton = button('Pausar alternância automática', 'Ⅱ', () => {
      paused = !paused;
      pauseButton.setAttribute('aria-label', paused ? 'Retomar alternância automática' : 'Pausar alternância automática');
      pauseButton.textContent = paused ? '▷' : 'Ⅱ';
      schedule();
    });
    pauseButton.className = 'featured-pause';
    const updateMotion = () => {
      if (motion.matches) transition.forEach((animation) => animation.cancel());
      pauseButton.hidden = motion.matches || !('IntersectionObserver' in window);
      schedule();
    };
    motion.addEventListener?.('change', updateMotion);
    updateMotion();
    root.append(controls, status);
    root.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      select(index + (event.key === 'ArrowLeft' ? -1 : 1), true);
    });
    root.addEventListener('focusin', schedule);
    root.addEventListener('focusout', () => queueMicrotask(schedule));
    root.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'mouse') return;
      hovered = true;
      schedule();
    });
    root.addEventListener('pointerleave', () => {
      hovered = false;
      schedule();
    });
    stage.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'touch' || !event.isPrimary || event.target.closest('button')) return;
      gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
      schedule();
    });
    stage.addEventListener('pointerup', (event) => {
      if (gesture?.id !== event.pointerId) return;
      const dx = event.clientX - gesture.x;
      const dy = event.clientY - gesture.y;
      gesture = undefined;
      if (Math.abs(dx) >= 42 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        suppressClickUntil = Date.now() + 400;
        select(index + (dx < 0 ? 1 : -1), true);
      } else schedule();
    });
    stage.addEventListener('pointercancel', () => {
      gesture = undefined;
      schedule();
    });
    stage.addEventListener('click', (event) => {
      if (event.detail && Date.now() < suppressClickUntil) event.preventDefault();
    }, true);
    document.addEventListener('visibilitychange', schedule);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.intersectionRatio >= 0.25;
        schedule();
      }, { threshold: [0, 0.25] }).observe(stage);
    }
  }

  select(0);
}
