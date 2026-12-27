import { feature, geoOrthographic, geoPath } from './vendor/geo.js';

// Points as positions on a ball of radius 1, where a straight-line distance is quick to compare
const onBall = ([lon, lat]) => {
  const a = lon * Math.PI / 180, b = lat * Math.PI / 180;
  return [Math.cos(b) * Math.cos(a), Math.cos(b) * Math.sin(a), Math.sin(b)];
};
const NEAR = (2 * Math.sin(700 / 6371 / 2)) ** 2; // 700 km, squared
const near = (p, q) => p.some(a => q.some(b => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2 < NEAR));

// Outline of a country as an SVG path in a 100 x 100 box: its biggest piece of land, plus every island that is
// near it or near another island already in. Far territories (French Guiana, Alaska) would make the rest tiny.
export function shapePath(world, code) {
  const { objects: { countries } } = world.topo;
  const { geometry } = feature(world.topo, countries.geometries.find(g => g.id === code));
  let left = (geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates)
    .map(rings => ({ rings, ball: rings[0].map(onBall), size: geoPath().area({ type: 'Polygon', coordinates: rings }) }))
    .sort((a, b) => b.size - a.size);
  const kept = left.splice(0, 1);
  for (const land of kept) { // grows while it runs
    kept.push(...left.filter(l => near(l.ball, land.ball)));
    left = left.filter(l => !kept.includes(l));
  }
  // Seen from right above its middle, north up
  const [x, y, z] = kept.flatMap(l => l.ball).reduce((sum, p) => sum.map((v, i) => v + p[i]), [0, 0, 0]);
  const shape = { type: 'MultiPolygon', coordinates: kept.map(l => l.rings) };
  const projection = geoOrthographic().clipAngle(90).precision(0.1)
    .rotate([-Math.atan2(y, x) * 180 / Math.PI, -Math.atan2(z, Math.hypot(x, y)) * 180 / Math.PI])
    .fitExtent([[4, 4], [96, 96]], shape);
  return geoPath(projection)(shape);
}
