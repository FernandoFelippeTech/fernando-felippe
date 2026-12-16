import { drawSignalField } from './scene-field.js?v=81fb8072a30b';

const MOBILE_BREAKPOINT = 720;
const MOBILE_NODE_LIMIT = 18;
const DESKTOP_NODE_LIMIT = 42;
const MAX_PIXEL_RATIO = 1.5;
const RESIZE_DELAY_MS = 140;
const CONNECTION_DISTANCE = 165;
const POINTER_DISTANCE = 190;
const SCROLL_PARALLAX = .18;
const GRAPHITE_LINE = 'rgba(129, 136, 150, 0.16)';
const GRAPHITE_NODE = 'rgba(164, 171, 184, 0.42)';
const AMBER_NODE = 'rgba(245, 166, 35, 0.76)';
const AMBER_LINE = 'rgba(245, 166, 35, 0.34)';
const SIGNAL = '#f4bf70';

export function getCanvasProfile(viewportWidth, devicePixelRatio = 1) {
  const pixelRatio = Math.min(MAX_PIXEL_RATIO, Math.max(1, devicePixelRatio || 1));
  return {
    nodeCount: viewportWidth <= MOBILE_BREAKPOINT ? MOBILE_NODE_LIMIT : DESKTOP_NODE_LIMIT,
    pixelRatio,
  };
}

function createNodes(count, width, height, random) {
  return Array.from({ length: count }, (_, index) => ({
    accent: index % 14 === 0,
    depth: 0.35 + random() * 0.65,
    radius: 0.7 + random() * 1.15,
    vx: (random() - 0.5) * 0.16,
    vy: (random() - 0.5) * 0.16,
    x: random() * width,
    y: random() * height,
    px: 0,
    py: 0,
  }));
}

const wrap = (value, size) => ((value % size) + size) % size;

export function initTechnicalCanvas(
  documentRef = globalThis.document,
  windowRef = globalThis.window,
  random = Math.random,
) {

  const canvas = documentRef?.getElementById?.('technical-canvas');
  const context = canvas?.getContext?.('2d');
  if (!canvas || !context || typeof windowRef?.requestAnimationFrame !== 'function') return undefined;

  const requestFrame = windowRef.requestAnimationFrame.bind(windowRef);
  const cancelFrame = windowRef.cancelAnimationFrame?.bind(windowRef) ?? (() => {});
  const setTimer = windowRef.setTimeout?.bind(windowRef) ?? globalThis.setTimeout;
  const clearTimer = windowRef.clearTimeout?.bind(windowRef) ?? globalThis.clearTimeout;
  const finePointer = windowRef.matchMedia?.('(hover: hover) and (pointer: fine)').matches === true;
  const reduced = windowRef.matchMedia?.('(prefers-reduced-motion: reduce)');
  let previousTime;
  let elapsed = 0;
  let frameId;
  let resizeTimer;
  let width = 1;
  let height = 1;
  let nodes = [];
  const pointer = {
    active: false,
    currentX: 0,
    currentY: 0,
    strength: 0,
    targetX: 0,
    targetY: 0,
  };

  const resetPointer = () => {
    pointer.active = false;
    pointer.targetX = width / 2;
    pointer.targetY = height / 2;
  };

  const resizeCanvas = () => {
    width = Math.max(1, Number(windowRef.innerWidth) || canvas.clientWidth || 1);
    height = Math.max(1, Number(windowRef.innerHeight) || canvas.clientHeight || 1);
    const { nodeCount, pixelRatio } = getCanvasProfile(width, windowRef.devicePixelRatio);

    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    nodes = createNodes(nodeCount, width, height, random);
    pointer.currentX = width / 2;
    pointer.currentY = height / 2;
    resetPointer();
  };

  const drawNetwork = (delta) => {
    const still = reduced?.matches === true;
    const scrollY = windowRef.scrollY || 0;
    context.clearRect(0, 0, width, height);
    pointer.currentX += (pointer.targetX - pointer.currentX) * 0.045;
    pointer.currentY += (pointer.targetY - pointer.currentY) * 0.045;
    pointer.strength += ((pointer.active && !still ? 1 : 0) - pointer.strength) * 0.06;

    drawSignalField(context, width, height, scrollY, elapsed, {
      x: pointer.currentX,
      y: pointer.currentY,
      strength: pointer.strength,
    });

    // Nodes drift and travel with the page at different depths (parallax), wrapping around.
    for (const node of nodes) {
      node.x += node.vx * delta * 60;
      node.y += node.vy * delta * 60;
      if (node.x < 0 || node.x > width) node.vx *= -1;
      if (node.y < 0 || node.y > height) node.vy *= -1;
      const offsetX = still ? 0 : (pointer.currentX - width / 2) * node.depth * 0.012;
      const offsetY = still ? 0 : (pointer.currentY - height / 2) * node.depth * 0.012;
      node.px = node.x + offsetX;
      node.py = wrap(node.y + offsetY - scrollY * node.depth * SCROLL_PARALLAX, height);
    }

    context.lineWidth = 0.7;
    for (let firstIndex = 0; firstIndex < nodes.length; firstIndex += 1) {
      const first = nodes[firstIndex];
      for (let secondIndex = firstIndex + 1; secondIndex < nodes.length; secondIndex += 1) {
        const second = nodes[secondIndex];
        const distance = Math.hypot(first.px - second.px, first.py - second.py);
        if (distance > CONNECTION_DISTANCE) continue;
        const weight = 1 - distance / CONNECTION_DISTANCE;

        context.beginPath();
        context.moveTo(first.px, first.py);
        context.lineTo(second.px, second.py);
        context.strokeStyle = GRAPHITE_LINE;
        context.globalAlpha = weight;
        context.stroke();

        // A few strong links carry a travelling signal: data moving through the network.
        if (!still && weight > .35 && (firstIndex * 7 + secondIndex * 3) % 5 === 0) {
          const t = (elapsed * .32 + ((firstIndex * 13 + secondIndex * 29) % 17) / 17) % 1;
          context.beginPath();
          context.arc(first.px + (second.px - first.px) * t, first.py + (second.py - first.py) * t, 1.3, 0, Math.PI * 2);
          context.fillStyle = SIGNAL;
          context.globalAlpha = weight * Math.sin(t * Math.PI);
          context.fill();
        }
      }
    }

    // The cursor behaves like one more node and links to its neighbours.
    if (pointer.strength > .02) {
      for (const node of nodes) {
        const distance = Math.hypot(node.px - pointer.currentX, node.py - pointer.currentY);
        if (distance > POINTER_DISTANCE) continue;
        context.beginPath();
        context.moveTo(pointer.currentX, pointer.currentY);
        context.lineTo(node.px, node.py);
        context.strokeStyle = AMBER_LINE;
        context.globalAlpha = (1 - distance / POINTER_DISTANCE) * pointer.strength;
        context.stroke();
      }
    }

    for (const node of nodes) {
      context.beginPath();
      context.arc(node.px, node.py, node.radius, 0, Math.PI * 2);
      context.fillStyle = node.accent ? AMBER_NODE : GRAPHITE_NODE;
      context.globalAlpha = 1;
      context.fill();
    }
  };

  const animate = (now) => {
    frameId = undefined;
    const interval = previousTime === undefined ? 0 : now - previousTime;
    if (previousTime === undefined || interval >= 32 || reduced?.matches) {
      const delta = reduced?.matches ? 0 : Math.min(.1, interval / 1000);
      elapsed += delta;
      drawNetwork(delta);
      previousTime = now;
    }
    if (!documentRef.hidden && !reduced?.matches) frameId = requestFrame(animate);
  };

  const startAnimation = () => {
    if (frameId === undefined && !documentRef.hidden) frameId = requestFrame(animate);
  };

  const pauseAnimation = () => {
    previousTime = undefined;
    if (frameId === undefined) return;
    cancelFrame(frameId);
    frameId = undefined;
  };

  const handleVisibility = () => {
    if (documentRef.hidden) pauseAnimation();
    else startAnimation();
  };

  const handleResize = () => {
    if (resizeTimer !== undefined) clearTimer(resizeTimer);
    resizeTimer = setTimer(() => {
      resizeTimer = undefined;
      resizeCanvas();
      startAnimation();
    }, RESIZE_DELAY_MS);
  };

  const handlePointerMove = (event) => {
    if (event.pointerType === 'touch' || reduced?.matches) return;
    const bounds = canvas.getBoundingClientRect();
    pointer.active = true;
    pointer.targetX = event.clientX - bounds.left;
    pointer.targetY = event.clientY - bounds.top;
  };
  const handlePointerOut = (event) => {
    if (!event.relatedTarget) resetPointer();
  };

  resizeCanvas();
  const onScroll = () => { if (reduced?.matches) startAnimation(); };
  windowRef.addEventListener?.('scroll', onScroll, { passive: true });
  reduced?.addEventListener?.('change', startAnimation);
  documentRef.addEventListener?.('visibilitychange', handleVisibility);
  windowRef.addEventListener?.('resize', handleResize);
  if (finePointer) {
    windowRef.addEventListener('pointermove', handlePointerMove, { passive: true });
    documentRef.addEventListener?.('pointerout', handlePointerOut);
  }
  startAnimation();

  return () => {
    pauseAnimation();
    reduced?.removeEventListener?.('change', startAnimation);
    windowRef.removeEventListener?.('scroll', onScroll);
    if (resizeTimer !== undefined) clearTimer(resizeTimer);
    documentRef.removeEventListener?.('visibilitychange', handleVisibility);
    windowRef.removeEventListener?.('resize', handleResize);
    if (finePointer) {
      windowRef.removeEventListener('pointermove', handlePointerMove);
      documentRef.removeEventListener?.('pointerout', handlePointerOut);
    }
  };
}
