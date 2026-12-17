import { drawSignalField } from './scene-field.js?v=81fb8072a30b';

const MAX_PIXEL_RATIO = 1.5;
const RESIZE_DELAY_MS = 140;

// The background is a single motif: the signal terrain drawn by scene-field.js.
export function getCanvasProfile(devicePixelRatio = 1) {
  return { pixelRatio: Math.min(MAX_PIXEL_RATIO, Math.max(1, devicePixelRatio || 1)) };
}

export function initTechnicalCanvas(
  documentRef = globalThis.document,
  windowRef = globalThis.window,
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
    const { pixelRatio } = getCanvasProfile(windowRef.devicePixelRatio);

    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    pointer.currentX = width / 2;
    pointer.currentY = height / 2;
    resetPointer();
  };

  const drawField = () => {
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
  };

  const animate = (now) => {
    frameId = undefined;
    const interval = previousTime === undefined ? 0 : now - previousTime;
    if (previousTime === undefined || interval >= 32 || reduced?.matches) {
      const delta = reduced?.matches ? 0 : Math.min(.1, interval / 1000);
      elapsed += delta;
      drawField();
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
