import { geoOrthographic, geoPath, geoGraticule10, geoDistance, geoInterpolate, feature } from './vendor/geo.js';

const still = matchMedia('(prefers-reduced-motion: reduce)');

// `colors` maps a country code to its colour. With `places` (code -> [lon, lat]) a dot is drawn there
// instead of filling the country. Returns { draw, show, zoom, destroy }.
export function createGlobe(canvas, world, colors, places) {
  const shapes = feature(world.topo, world.topo.objects.countries).features;
  const land = { type: 'FeatureCollection', features: shapes };
  const dots = places ? [...places].map(([c, at]) => ({ c, at })) : world.countries.filter(c => c.small);
  const grid = geoGraticule10();
  const ctx = canvas.getContext('2d');
  const projection = geoOrthographic().clipAngle(90).precision(0.4).rotate([10, -25]);
  const path = geoPath(projection, ctx);
  let size = 0, k = 1, frame = 0, flight = 0;

  function paint() {
    frame = 0;
    if (!size) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    projection.translate([size / 2, size / 2]).scale((size / 2 - 4) * k);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    const fill = (shape, color) => { ctx.beginPath(); path(shape); ctx.fillStyle = color; ctx.fill(); };
    const line = (shape, color, width) => { ctx.beginPath(); path(shape); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke(); };
    fill({ type: 'Sphere' }, '#2a6fdb');
    line(grid, '#ffffff26', 1);
    fill(land, '#fff6dc');
    if (!places) for (const s of shapes) if (colors.has(s.id)) fill(s, colors.get(s.id));
    line(land, '#1b1f4b', 0.6);
    line({ type: 'Sphere' }, '#1b1f4b', 3);
    const [x, y] = projection.rotate();
    for (const c of dots) if (colors.has(c.c) && geoDistance(c.at, [-x, -y]) < Math.PI / 2) {
      const [cx, cy] = projection(c.at);
      ctx.beginPath(); ctx.arc(cx, cy, places ? 8 : 6, 0, 7); ctx.fillStyle = colors.get(c.c); ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = '#1b1f4b'; ctx.stroke();
    }
  }
  const draw = () => { frame ||= requestAnimationFrame(paint); };

  function show([lon, lat]) {
    cancelAnimationFrame(flight);
    const [x, y] = projection.rotate(), path = geoInterpolate([-x, -y], [lon, lat]);
    const start = performance.now(), time = still.matches ? 1 : 700;
    const step = now => {
      const t = Math.min(1, Math.max(0, (now - start) / time)), p = path(1 - (1 - t) ** 3);
      projection.rotate([-p[0], -p[1]]);
      paint();
      if (t < 1) flight = requestAnimationFrame(step);
    };
    flight = requestAnimationFrame(step);
  }
  const zoom = by => { k = Math.min(8, Math.max(1, k * by)); draw(); };

  const fingers = new Map();
  canvas.addEventListener('pointerdown', e => { cancelAnimationFrame(flight); canvas.setPointerCapture(e.pointerId); fingers.set(e.pointerId, [e.clientX, e.clientY]); });
  canvas.addEventListener('pointermove', e => {
    const old = fingers.get(e.pointerId);
    if (!old) return;
    const now = [e.clientX, e.clientY];
    if (fingers.size === 1) {
      const speed = 57.3 / projection.scale(), [x, y] = projection.rotate();
      projection.rotate([x + (now[0] - old[0]) * speed, Math.max(-90, Math.min(90, y - (now[1] - old[1]) * speed))]);
      draw();
    } else {
      const other = [...fingers].find(([id]) => id !== e.pointerId)[1];
      const gap = p => Math.hypot(p[0] - other[0], p[1] - other[1]) || 1;
      zoom(gap(now) / gap(old));
    }
    fingers.set(e.pointerId, now);
  });
  for (const end of ['pointerup', 'pointercancel']) canvas.addEventListener(end, e => fingers.delete(e.pointerId));
  canvas.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * 0.002)); }, { passive: false });

  const resize = new ResizeObserver(() => {
    const box = canvas.getBoundingClientRect();
    size = Math.min(box.width, box.height);
    if (!size) return;
    canvas.style.width = canvas.style.height = `${size}px`;
    canvas.style.margin = 'auto';
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = canvas.height = Math.round(size * dpr);
    paint();
  });
  const fit = () => { canvas.style.width = canvas.style.height = ''; };
  addEventListener('resize', fit);
  resize.observe(canvas);
  return { draw, show, zoom, destroy() { resize.disconnect(); removeEventListener('resize', fit); cancelAnimationFrame(frame); cancelAnimationFrame(flight); } };
}
