import { t } from './i18n.js?v=e4158436f7d6';

const SCENE_DURATION = 3200;

export function initProjectShowcases(projects) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let active;
  const players = new Map();
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.intersectionRatio < 0.2 && active === players.get(entry.target)) active?.stop();
    }
  }, { threshold: [0, 0.2] }) : null;

  for (const project of projects) {
    const figure = project.querySelector('.project-preview');
    const cover = figure?.querySelector('img');
    const poster = cover?.closest('picture') ?? cover;
    const list = figure?.querySelector('[data-demo-scenes]');
    const scenes = Array.from(list?.querySelectorAll('[data-image]') ?? [], (item) => ({
      url: item.dataset.image,
      label: item.textContent.trim(),
    }));
    if (!poster || !scenes.length) continue;

    const name = project.querySelector('h3').textContent;
    const stage = document.createElement('div');
    stage.className = 'showcase-stage';
    const frame = document.createElement('div');
    frame.className = 'showcase-window';
    frame.setAttribute('aria-hidden', 'true');
    frame.textContent = name;
    const caption = document.createElement('span');
    caption.className = 'showcase-scene-caption';
    caption.setAttribute('aria-hidden', 'true');
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'showcase-toggle';
    toggle.setAttribute('aria-label', t('js.demo', { name }));
    toggle.setAttribute('aria-pressed', 'false');
    poster.before(frame, stage);
    stage.append(poster, caption, toggle);
    figure.classList.add('has-showcase');

    let frames;
    let timer;
    let version = 0;
    let sceneIndex = 0;
    let playingByHover = false;
    let pressedWith;
    let shownImage;

    function loadScenes() {
      return Promise.all(scenes.map(async ({ url, label }) => {
        const image = new Image();
        image.className = 'showcase-scene';
        image.alt = '';
        image.setAttribute('aria-hidden', 'true');
        image.src = url;
        try {
          await image.decode();
          stage.insertBefore(image, caption);
          return { image, label };
        } catch {
          return null;
        }
      })).then((loaded) => [
        { label: list.dataset.opening || t('js.overview') },
        ...loaded.filter(Boolean),
      ]);
    }

    function showScene(scenesLoaded) {
      const { image, label } = scenesLoaded[sceneIndex];
      shownImage?.classList.remove('is-current');
      shownImage = image;
      image?.classList.add('is-current');
      caption.textContent = label;
      timer = setTimeout(() => {
        sceneIndex = (sceneIndex + 1) % scenesLoaded.length;
        showScene(scenesLoaded);
      }, SCENE_DURATION);
    }

    function stop() {
      version += 1;
      clearTimeout(timer);
      shownImage?.classList.remove('is-current');
      shownImage = undefined;
      stage.classList.remove('is-playing');
      figure.classList.remove('is-elevated');
      toggle.setAttribute('aria-pressed', 'false');
      if (active === player) active = undefined;
    }

    async function start(byHover) {
      if (active === player || document.hidden || toggle.hidden) return;
      active?.stop();
      active = player;
      playingByHover = byHover;
      const run = ++version;
      figure.classList.add('is-elevated');
      toggle.setAttribute('aria-pressed', 'true');
      const scenesLoaded = await (frames ??= loadScenes());
      if (scenesLoaded.length < 2) {
        toggle.hidden = true;
        stop();
      }
      if (run !== version) return;
      sceneIndex = 0;
      stage.classList.add('is-playing');
      showScene(scenesLoaded);
    }

    const player = { stop, stage };
    players.set(stage, player);
    observer?.observe(stage);
    project.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse' && !reducedMotion.matches) void start(true);
    });
    project.addEventListener('pointerleave', () => {
      if (active === player && playingByHover) stop();
    });
    // WebKit can dispatch a mouse click after a touch pointerup.
    toggle.addEventListener('pointerdown', (event) => { pressedWith = event.pointerType; });
    toggle.addEventListener('pointercancel', () => { pressedWith = undefined; });
    toggle.addEventListener('click', (event) => {
      const input = event.detail === 0 ? 'keyboard' : pressedWith || event.pointerType;
      pressedWith = undefined;
      if (input === 'mouse' && !reducedMotion.matches) return;
      if (active === player) stop();
      else void start(false);
    });
    toggle.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && active === player) stop();
    });
  }

  document.addEventListener('pointerdown', (event) => {
    if (active && !active.stage.contains(event.target)) active.stop();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) active?.stop();
  });
  reducedMotion.addEventListener?.('change', () => active?.stop());
}
