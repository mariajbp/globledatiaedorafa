// The striped and dotted shapes, and the globe's stand. Everything is drawn from numbers, no image files.
const STAR = Array.from({ length: 20 }, (_, i) => {
  const r = i % 2 ? 37 : 50, a = (i * Math.PI) / 10;
  return [50 + r * Math.sin(a), 50 - r * Math.cos(a)];
});
export const starPolygon = STAR.map(p => p.map(n => `${n.toFixed(2)}%`).join(' ')).join(',');

const inStar = (x, y) => {
  let inside = false;
  for (let i = 0, j = STAR.length - 1; i < STAR.length; j = i++) {
    const [a, b] = STAR[i], [c, d] = STAR[j];
    if ((b > y) !== (d > y) && x < ((c - a) * (y - b)) / (d - b) + a) inside = !inside;
  }
  return inside;
};
const inDisc = (cx, cy, r) => (x, y) => Math.hypot(x - cx, y - cy) < r;

// Vertical bars with round ends, cut to a shape
function stripes(inside, step, shift = 0) {
  let d = '';
  const half = step / 4;
  for (let x = step / 2 + shift; x < 100; x += step) {
    let start = null;
    for (let y = 0; y <= 100.5; y += 0.5) {
      const now = inside(x, y);
      if (now && start === null) start = y;
      if (!now && start !== null) { if (y - start > step / 2) d += `M${x.toFixed(2)} ${(start + half).toFixed(1)}V${(y - half).toFixed(1)}`; start = null; }
    }
  }
  return d;
}
function dots(inside, step) {
  let d = '';
  for (let row = 0, y = step / 4; y < 100; y += step / 2, row++)
    for (let x = step / 4 + (row % 2 ? step / 2 : 0); x < 100; x += step) if (inside(x, y)) d += `M${x.toFixed(2)} ${y.toFixed(2)}h.01`;
  return d;
}
const mark = (d, color, width) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
const svg = (cls, box, inner) => `<svg class="${cls}" viewBox="${box}" aria-hidden="true">${inner}</svg>`;

export const starArt = kind => svg('pattern', '0 0 100 100', kind === 'dots' ? mark(dots(inStar, 4.4), 'var(--orange)', 2.3) : mark(stripes(inStar, 4), 'var(--lavender)', 2));

// Globe circle is centred on 50,47 with radius 40 (see .globe canvas in style.css)
export const standArt = svg('stand', '0 0 100 108',
  mark(dots(inDisc(90, 10, 8.5), 2.6), 'var(--orange)', 1.4)
  + mark(stripes(inDisc(9, 82, 8.5), 2.6), 'var(--green)', 1.3)
  + '<g stroke="var(--lavender)" stroke-width="1" stroke-linecap="round" fill="none"><path d="M9 9v11M3.5 14.5h11M5.2 10.7l7.6 7.6M12.8 10.7l-7.6 7.6"/></g>'
  + '<g fill="none" stroke="var(--blue)" stroke-linecap="round"><path stroke-width="3.6" d="M66.6 5.6 69 0.9M31 93 33.4 88.4"/>'
  + '<path stroke-width="3.4" d="M61.5 2.4A46 46 0 1 1 25.6 86"/></g>'
  + '<g fill="var(--blue)"><circle cx="50" cy="97" r="4.4"/><rect x="39" y="98.6" width="22" height="5" rx="2.5"/><rect x="32" y="102.4" width="36" height="5.6" rx="2.6"/></g>');
