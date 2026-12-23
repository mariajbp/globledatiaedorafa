// Adds `lite` to data/world.json: a lighter map for normal zoom, so the globe turns smoothly.
import fs from 'node:fs';
import { feature, quantize } from 'topojson-client';
import { presimplify, simplify } from 'topojson-simplify';
import { geoArea } from 'd3-geo';

const file = 'data/world.json';
const world = JSON.parse(fs.readFileSync(file));
const count = t => t.arcs.reduce((n, a) => n + a.length, 0);
// 0.03 square degrees is less than a pixel on a globe 600 pixels wide
world.lite = quantize(simplify(presimplify(world.topo), 0.03), 1e4);

// A squashed island can turn inside out and paint the whole globe: stop if any shape grew
const full = feature(world.topo, world.topo.objects.countries).features;
feature(world.lite, world.lite.objects.countries).features.forEach((f, i) => {
  const parts = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  for (const p of parts) if (geoArea({ type: 'Polygon', coordinates: p }) > geoArea(full[i]) + 0.01) throw new Error(`Inside out: ${f.id}`);
});
fs.writeFileSync(file, JSON.stringify(world));
console.log('points:', count(world.topo), '->', count(world.lite), '| file KB:', Math.round(fs.statSync(file).size / 1024));
