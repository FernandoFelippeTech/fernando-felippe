// Wireframes are sampled once. All sections share the particle canvas and its clock.
const TAU = Math.PI * 2;
const ink = 'rgba(161, 174, 188, .29)';
const brass = 'rgba(237, 174, 80, .58)';
const faint = 'rgba(204, 169, 110, .21)';

function curve(steps, point, color = ink, pulse = false) {
  return { points: Array.from({ length: steps + 1 }, (_, i) => point(i / steps)), color, pulse };
}

function orbitalField() {
  return [-.81, -.27, .22, .75].map((tilt, i) => curve(96, (u) => {
    const a = TAU * u;
    return [1.13 * Math.cos(a), Math.sin(a) * Math.sin(tilt), Math.sin(a) * Math.cos(tilt)];
  }, i % 2 ? brass : ink, true));
}

function contours() {
  return Array.from({ length: 15 }, (_, i) => curve(70, (u) => {
    const x = (u - .5) * 3.4;
    const z = (i - 7) / 10;
    const ridge = Math.cos(x * 2.4 + z * 1.8) * Math.exp(-x * x * .5);
    return [x, z * .65 + ridge * .34, z + .14 * Math.sin(x * 3)];
  }, i % 5 === 0 ? brass : ink, i % 5 === 0));
}

function circuits() {
  return Array.from({ length: 14 }, (_, i) => {
    const offset = (i - 6.5) * .095;
    const path = [[-1.7, offset, -.5], [-.82, offset, -.5], [-.45, offset - .28, -.12],
      [.35 + i * .04, offset - .28, -.12], [.77 + i * .04, offset + .07, .24], [1.8, offset + .07, .24]];
    return { points: path, color: i % 4 === 0 ? brass : ink, pulse: i % 3 === 0 };
  });
}

function frames() {
  return Array.from({ length: 8 }, (_, i) => {
    const z = (i - 3) * .21, x = (i - 3) * .07;
    return { points: [[x-1,-.55,z],[x+.91,-.55,z],[x+1,-.46,z],[x+1,.55,z],[x-1,.55,z],[x-1,-.55,z]],
      color: i % 3 ? faint : brass, pulse: i % 3 === 0 };
  });
}

const scenes = {
  hero: { shape: orbitalField(), x: .74, y: .48, size: .35, roll: -.23 },
  about: { shape: contours(), x: .33, y: .60, size: .44, roll: -.22 },
  skills: { shape: circuits(), x: .70, y: .49, size: .48, roll: -.36 },
  projects: { shape: frames(), x: .70, y: .52, size: .39, roll: -.12 },
  contact: { shape: contours().slice(1, 8), x: .18, y: .88, size: .40, roll: -.16 },
};

function paint(ctx, scene, strength, width, height, t, scroll, pointer) {
  const mobile = width <= 720;
  const rx = mobile ? width * .62 : Math.min(width * scene.size, height * .83);
  const yaw = .23 + Math.sin(t * .18) * .19 + pointer.x * .07;
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const pitch = -.18 + Math.cos(t * .15) * .10 + pointer.y * .05;
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  ctx.save();
  ctx.translate(width * (mobile ? .56 : scene.x) + pointer.x * 11, height * scene.y + scroll + pointer.y * 8);
  ctx.rotate(scene.roll + .035 * Math.sin(t * .16));
  ctx.globalAlpha = strength * (mobile ? .73 : .94);
  scene.shape.forEach(({ points, color, pulse }, index) => {
    if (mobile && index % 2 && !pulse) return;
    const project = ([x, y, z]) => {
      const depth = z * cy - x * sy;
      const scale = rx / (1.13 - .16 * (depth * cp + y * sp));
      return [(x * cy + z * sy) * scale, (y * cp - depth * sp) * scale];
    };
    ctx.beginPath();
    points.forEach((point, i) => {
      const [x, y] = project(point);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = color;
    ctx.lineWidth = pulse ? 1.15 : .85;
    ctx.stroke();
    if (pulse) {
      const cursor = ((t * .07 + index * .29) % 1) * (points.length - 1);
      const a = Math.floor(cursor), k = cursor - a;
      const [x1,y1] = project(points[a]), [x2,y2] = project(points[a + 1]);
      const x = x1 + (x2 - x1) * k, y = y1 + (y2 - y1) * k;
      ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fillStyle = 'rgba(245,166,35,.15)'; ctx.fill();
      ctx.beginPath(); ctx.arc(x, y, 2, 0, TAU); ctx.fillStyle = '#f4bf70'; ctx.fill();
    }
  });
  ctx.restore();
}

// The viewport band crossfades neighboring scenes, including when navigating by anchor.
export function drawSectionField(ctx, sections, width, height, scrollY, time, pointer) {
  const center = scrollY + height * .5;
  const band = height * .58;
  for (const { id, top, bottom } of sections) {
    const scene = scenes[id];
    if (!scene) continue;
    const overlap = Math.min(center + band / 2, bottom) - Math.max(center - band / 2, top);
    if (overlap <= 0) continue;
    const depth = Math.max(-height * .22, Math.min(height * .22, ((top + bottom) / 2 - center) * .16));
    paint(ctx, scene, Math.min(1, overlap / band), width, height, time, depth, pointer);
  }
}
