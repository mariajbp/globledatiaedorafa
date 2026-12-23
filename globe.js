import { geoOrthographic, geoDistance, geoInterpolate, feature } from './vendor/geo.js';

const still = matchMedia('(prefers-reduced-motion: reduce)');

// Smallest-ish circle around a country, to tell quickly whether it can be seen
function boundingCap({ geometry }) {
  const points = (geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates).flatMap(p => p[0]);
  const sum = [0, 0, 0];
  for (const [lon, lat] of points) {
    const a = lon * Math.PI / 180, b = lat * Math.PI / 180;
    sum[0] += Math.cos(b) * Math.cos(a); sum[1] += Math.cos(b) * Math.sin(a); sum[2] += Math.sin(b);
  }
  const at = [Math.atan2(sum[1], sum[0]) * 180 / Math.PI, Math.atan2(sum[2], Math.hypot(sum[0], sum[1])) * 180 / Math.PI];
  return { at, radius: Math.max(...points.map(p => geoDistance(p, at))) + 0.02 };
}

// Adds points to long straight lines once, so they don't have to be curved again on every frame
function curved(line) {
  const out = [line[0]];
  for (let i = 1; i < line.length; i++) {
    const n = Math.ceil(geoDistance(line[i - 1], line[i]) / 0.06), step = n > 1 && geoInterpolate(line[i - 1], line[i]);
    for (let j = 1; j < n; j++) out.push(step(j / n));
    out.push(line[i]);
  }
  return out;
}
// Points as positions on a ball of radius 1 (x, y, z, x, y, z...), ready to be turned quickly
const onBall = line => Float32Array.from(line.flatMap(([lon, lat]) => {
  const a = lon * Math.PI / 180, b = lat * Math.PI / 180;
  return [Math.cos(b) * Math.cos(a), Math.cos(b) * Math.sin(a), Math.sin(b)];
}));
const load = topo => feature(topo, topo.objects.countries).features.map(f => ({ id: f.id, geometry: f.geometry,
  rings: (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).flat().map(ring => onBall(curved(ring))) }));
const range = (from, to, by) => Array.from({ length: Math.floor((to - from) / by) + 1 }, (_, i) => from + i * by);
const grid = [
  ...range(-180, 150, 30).map(x => range(-90, 90, 3).map(y => [x, y])),
  ...range(-60, 60, 30).map(y => range(-180, 180, 3).map(x => [x, y])),
].map(onBall);
const INK = '#4a4d55';

// `route` is the list of guesses in order ({ at, color }): the latest ones are joined by arcs.
// `colors` maps a country code to its colour. With `places` (code -> [lon, lat]) a dot is drawn there
// instead of filling the country. Returns { draw, show, zoom, destroy }.
export function createGlobe(canvas, world, colors, places, route) {
  // Light map for normal zoom, full detail when zoomed in. Both have the countries in the same order.
  const detailed = load(world.topo), light = load(world.lite);
  const dots = places ? [...places].map(([c, at]) => ({ c, at })) : world.countries.filter(c => c.small);
  const ctx = canvas.getContext('2d');
  const projection = geoOrthographic().clipAngle(90).precision(0).rotate([10, -25]);
  const caps = detailed.map(boundingCap);
  let size = 0, k = 1, frame = 0, last = 0;
  // What is moving right now
  let flight = null;   // turning to a country
  let spin = null;     // gliding after a drag, in degrees per ms
  let zoomTo = 1;

  // Adds a line to the drawing as seen from the front. Points behind the globe slide to its edge if the
  // line is a border (closed), or are left out if it is a grid line. This is the part that must be fast.
  function trace(line, view, closed) {
    const { ex, ey, nx, ny, nz, cx, cy, cz, half, S } = view;
    if (closed) { // skip what is entirely behind
      let front = false;
      for (let i = 0; i < line.length; i += 3) if (line[i] * cx + line[i + 1] * cy + line[i + 2] * cz > 0) { front = true; break; }
      if (!front) return;
    }
    let pen = false, lx = 0, ly = 0;
    for (let i = 0; i < line.length; i += 3) {
      const a = line[i], b = line[i + 1], c = line[i + 2];
      let x = a * ex + b * ey, y = a * nx + b * ny + c * nz;
      if (a * cx + b * cy + c * cz < 0) {
        if (!closed) { pen = false; continue; }
        const out = 1 / (Math.hypot(x, y) || 1);
        x *= out; y *= out;
      }
      x = half + x * S; y = half - y * S;
      if (!pen) { ctx.moveTo(x, y); pen = true; } else if (Math.abs(x - lx) + Math.abs(y - ly) < 0.6) continue; // too close to see
      else ctx.lineTo(x, y);
      lx = x; ly = y;
    }
    if (closed) ctx.closePath();
  }

  function paint() {
    if (!size) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const half = size / 2, R = half - 2;
    projection.translate([half, half]).scale(R * k);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.beginPath(); ctx.arc(half, half, R, 0, 7);
    ctx.fillStyle = '#b3b6bc'; ctx.fill();
    ctx.clip(); // stays a round globe on its stand, also when zoomed in

    // Only work on countries that can be seen: not behind the globe, nor outside the circle when zoomed in
    const [x, y] = projection.rotate(), middle = [-x, -y];
    const a = -x * Math.PI / 180, b = -y * Math.PI / 180;
    const view = { half, S: R * k, ex: -Math.sin(a), ey: Math.cos(a),
      nx: -Math.sin(b) * Math.cos(a), ny: -Math.sin(b) * Math.sin(a), nz: Math.cos(b),
      cx: Math.cos(b) * Math.cos(a), cy: Math.cos(b) * Math.sin(a), cz: Math.sin(b) };
    const reach = Math.asin(Math.min(1, 1 / k));
    const visible = (k > 2 ? detailed : light).filter((_, i) => geoDistance(caps[i].at, middle) < caps[i].radius + reach);
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (const f of visible) for (const ring of f.rings) trace(ring, view, true);
    ctx.fillStyle = '#fff'; ctx.fill();
    ctx.strokeStyle = '#8b8f98'; ctx.lineWidth = 0.7; ctx.stroke();
    if (!places) for (const f of visible) if (colors.has(f.id)) {
      ctx.beginPath(); for (const ring of f.rings) trace(ring, view, true);
      ctx.fillStyle = colors.get(f.id); ctx.fill();
      ctx.strokeStyle = '#000'; ctx.lineWidth = 1; ctx.stroke();
    }
    ctx.beginPath(); for (const line of grid) trace(line, view, false);
    ctx.strokeStyle = '#4a4d5580'; ctx.lineWidth = 1.2; ctx.stroke();

    for (let i = Math.max(1, route.length - 4); i < route.length; i++) arc(route[i - 1], route[i], middle, half);
    for (const c of dots) if (colors.has(c.c) && geoDistance(c.at, middle) < Math.PI / 2) {
      const [cx, cy] = projection(c.at);
      ctx.beginPath(); ctx.arc(cx, cy, places ? 7 : 5, 0, 7); ctx.fillStyle = colors.get(c.c); ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = '#000'; ctx.stroke();
    }
    ctx.restore();
    ctx.beginPath(); ctx.arc(half, half, R, 0, 7); ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
  }

  // A thick band that curves from one guess to the next, always bending to the same side, fading from one colour to the other
  function arc(a, b, middle, half) {
    const way = geoInterpolate(a.at, b.at), steps = 28;
    const from = a.color.match(/\d+/g), to = b.color.match(/\d+/g);
    const [ax, ay] = projection(a.at), [bx, by] = projection(b.at), bend = 0.38;
    let old = null;
    ctx.lineWidth = Math.max(5, half / 26);
    ctx.lineCap = 'butt';
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, at = way(t), lift = bend * Math.sin(Math.PI * t);
      const [px, py] = projection(at);
      const now = geoDistance(at, middle) < Math.PI / 2 && [px + (by - ay) * lift, py - (bx - ax) * lift];
      if (now && old) {
        ctx.strokeStyle = `rgb(${from.map((v, c) => Math.round(+v + (to[c] - v) * t)).join()})`;
        // a hair longer than needed, so no gaps show between the pieces
        ctx.beginPath(); ctx.moveTo(...old); ctx.lineTo(now[0] + (now[0] - old[0]) * 0.08, now[1] + (now[1] - old[1]) * 0.08); ctx.stroke();
      }
      old = now;
    }
    ctx.lineWidth = 1.6; ctx.strokeStyle = '#000';
    for (const p of [a, b]) if (geoDistance(p.at, middle) < Math.PI / 2) {
      ctx.beginPath(); ctx.arc(...projection(p.at), places ? 11 : 8, 0, 7); ctx.stroke();
    }
  }

  const turn = (dx, dy) => {
    const [x, y] = projection.rotate();
    projection.rotate([x + dx, Math.max(-90, Math.min(90, y + dy))]);
  };
  // One loop moves everything and paints once per screen refresh. It stops by itself when nothing moves.
  function tick(now) {
    const dt = last ? Math.min(50, Math.max(0, now - last)) : 16;
    last = now;
    if (flight) {
      flight.t = Math.min(1, flight.t + dt / flight.time);
      const t = flight.t, eased = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
      const p = flight.path(eased);
      projection.rotate([-p[0], -p[1]]);
      if (t === 1) flight = null;
    }
    if (spin) {
      turn(spin[0] * dt, spin[1] * dt);
      const slower = Math.exp(-dt / 350);
      spin = [spin[0] * slower, spin[1] * slower];
      if (Math.hypot(...spin) * projection.scale() / 57.3 < 0.01) spin = null; // slower than 10 pixels a second
    }
    if (k !== zoomTo) {
      k += (zoomTo - k) * (still.matches ? 1 : 1 - Math.exp(-dt / 80));
      if (Math.abs(zoomTo - k) < 0.002) k = zoomTo;
    }
    paint();
    if (flight || spin || k !== zoomTo) frame = requestAnimationFrame(tick);
    else frame = last = 0;
  }
  const draw = () => { frame ||= requestAnimationFrame(tick); };

  function show(at) {
    const [x, y] = projection.rotate(), from = [-x, -y];
    spin = null;
    flight = { path: geoInterpolate(from, at), t: 0, time: still.matches ? 1 : 500 + 250 * geoDistance(from, at) };
    draw();
  }
  const limit = n => Math.min(8, Math.max(1, n));
  const zoom = by => { zoomTo = limit(zoomTo * by); draw(); };

  const fingers = new Map();
  let trail = []; // the last moments of a drag, to know how fast it was going when let go
  canvas.addEventListener('pointerdown', e => {
    flight = spin = null;
    trail = [];
    canvas.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
  });
  canvas.addEventListener('pointermove', e => {
    const old = fingers.get(e.pointerId);
    if (!old) return;
    const now = [e.clientX, e.clientY];
    if (fingers.size === 1) {
      const speed = 57.3 / projection.scale(), dx = (now[0] - old[0]) * speed, dy = (old[1] - now[1]) * speed;
      turn(dx, dy);
      trail = [...trail.filter(m => e.timeStamp - m.at < 100), { at: e.timeStamp, dx, dy }];
    } else { // pinch: follow the fingers exactly
      const other = [...fingers].find(([id]) => id !== e.pointerId)[1];
      const gap = p => Math.hypot(p[0] - other[0], p[1] - other[1]) || 1;
      k = zoomTo = limit(k * gap(now) / gap(old));
      trail = [];
    }
    draw();
    fingers.set(e.pointerId, now);
  });
  canvas.addEventListener('pointerup', e => {
    fingers.delete(e.pointerId);
    const recent = trail.filter(m => e.timeStamp - m.at < 100);
    trail = [];
    // Keep gliding only if the finger was still moving when it left
    if (fingers.size || still.matches || recent.length < 2 || e.timeStamp - recent.at(-1).at > 50) return;
    const time = Math.max(16, e.timeStamp - recent[0].at);
    const sum = key => recent.slice(1).reduce((n, m) => n + m[key], 0) / time;
    spin = [sum('dx'), sum('dy')];
    draw();
  });
  canvas.addEventListener('pointercancel', e => { fingers.delete(e.pointerId); trail = []; });
  canvas.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * 0.002)); }, { passive: false });

  const resize = new ResizeObserver(() => {
    size = canvas.getBoundingClientRect().width;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = canvas.height = Math.round(size * dpr);
    paint();
  });
  resize.observe(canvas);
  return { draw, show, zoom, destroy() { resize.disconnect(); cancelAnimationFrame(frame); } };
}
