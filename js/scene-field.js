// One continuous "signal terrain" behind the whole page. Every section shares the same
// motif, palette and clock; scrolling only advances the phase, so the background never
// switches style between sections.
const TAU = Math.PI * 2;
const INK = 'rgba(161, 174, 188, 1)';
const BRASS = 'rgba(237, 174, 80, 1)';
const PULSE_HALO = 'rgba(245, 166, 35, .16)';
const PULSE_CORE = '#f4bf70';

export function getFieldProfile(width) {
  const mobile = width <= 720;
  return {
    lines: mobile ? 9 : 16,
    step: mobile ? 30 : 22,
    top: mobile ? .62 : .54,
  };
}

function ridge(x, index, phase, width) {
  const u = x / Math.max(1, width);
  return Math.sin(u * 7.1 + phase + index * .38) * .55
    + Math.sin(u * 13.3 - phase * .74 + index * .91) * .28
    + Math.sin(u * 3.2 + phase * .41 - index * .22) * .17;
}

// pointer: { x, y } in CSS pixels, plus `strength` 0..1 (0 without a fine pointer).
export function drawSignalField(ctx, width, height, scrollY, time, pointer = { x: 0, y: 0, strength: 0 }) {
  const { lines, step, top } = getFieldProfile(width);
  const phase = time * .12 + scrollY * .0016;
  const span = height * (1 - top);
  const sigma = Math.max(90, width * .09);

  for (let index = 0; index < lines; index += 1) {
    const depth = index / (lines - 1);
    const base = height * top + span * Math.pow(depth, 1.35) + 8;
    const amplitude = 10 + depth * 34;
    const accent = index % 4 === 1;
    const yAt = (x) => {
      const lift = pointer.strength
        * Math.exp(-((x - pointer.x) ** 2) / (2 * sigma * sigma))
        * Math.max(0, 1 - Math.abs(pointer.y - base) / (height * .55))
        * (18 + depth * 26);
      return base + ridge(x, index, phase, width) * amplitude - lift;
    };

    ctx.beginPath();
    for (let x = -step; x <= width + step; x += step) {
      const y = yAt(x);
      if (x === -step) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = accent ? BRASS : INK;
    ctx.globalAlpha = accent ? .1 + depth * .28 : .05 + depth * .2;
    ctx.lineWidth = accent ? 1.1 : .8;
    ctx.stroke();

    if (accent) {
      const x = ((time * .045 + index * .37) % 1) * (width + 80) - 40;
      const y = yAt(x);
      ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.arc(x, y, 6, 0, TAU); ctx.fillStyle = PULSE_HALO; ctx.fill();
      ctx.beginPath(); ctx.arc(x, y, 1.9, 0, TAU); ctx.fillStyle = PULSE_CORE; ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}
