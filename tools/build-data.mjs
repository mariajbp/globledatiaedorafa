// Builds data/world.json (map, country names, border-to-border distances) and vendor/geo.js.
// Only needed if you change the country list or names: npm run build
import fs from 'node:fs';
import { createRequire } from 'node:module';
import * as tc from 'topojson-client';
import { topology } from 'topojson-server';
import { presimplify, simplify, quantile } from 'topojson-simplify';
import { geoArea, geoCentroid } from 'd3-geo';
import iso from 'i18n-iso-countries';
import { buildSync } from 'esbuild';

const load = createRequire(import.meta.url);
const w50 = load('world-atlas/countries-50m.json');
const w10 = load('world-atlas/countries-10m.json');

// 193 UN members + Vatican, Palestine, Kosovo, Taiwan
const CODES = `AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI CV KH CM CA CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI KP KR KW KG LA LV LB LS LR LY LI LT LU MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG MK NO OM PK PW PA PG PY PE PH PL PT QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA SS ES LK SD SR SE CH SY TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VE VN YE ZM ZW VA PS XK TW`.split(/\s+/);

const EN = { CD: 'DR Congo', CG: 'Republic of the Congo', MM: 'Myanmar', PS: 'Palestine', TR: 'Turkey', AG: 'Antigua and Barbuda', BA: 'Bosnia and Herzegovina', KN: 'Saint Kitts and Nevis', LC: 'Saint Lucia', VC: 'Saint Vincent and the Grenadines', ST: 'São Tomé and Príncipe', TT: 'Trinidad and Tobago', CI: 'Ivory Coast' };
const FR = { CD: 'RD Congo', CG: 'République du Congo', MM: 'Myanmar', PS: 'Palestine', VA: 'Vatican' };
const ALIASES = { US: ['USA', 'US', 'America', 'United States of America', 'États-Unis d’Amérique'], GB: ['UK', 'Great Britain', 'England', 'Angleterre', 'Grande-Bretagne'], AE: ['UAE', 'EAU'], CD: ['Democratic Republic of the Congo', 'République démocratique du Congo', 'Congo-Kinshasa', 'DRC', 'RDC'], CG: ['Congo', 'Congo-Brazzaville'], CZ: ['Czech Republic', 'République tchèque'], MM: ['Burma', 'Birmanie'], TR: ['Türkiye'], CI: ['Côte d’Ivoire'], SZ: ['Swaziland'], CV: ['Cabo Verde'], TL: ['East Timor', 'Timor-Leste'], VA: ['Vatican', 'Holy See'], MK: ['Macedonia', 'Macédoine'], NL: ['Holland', 'Hollande'], CF: ['CAR'], BA: ['Bosnia', 'Bosnie'] };

const enNames = new Intl.DisplayNames('en', { type: 'region' });
const frNames = new Intl.DisplayNames('fr', { type: 'region' });
const PARENT = { 'N. Cyprus': 'CY', Somaliland: 'SO', Kosovo: 'XK' };
const codeOf = g => PARENT[g.properties.name] ?? (g.id ? iso.numericToAlpha2(g.id) : undefined);

function features(world) {
  const groups = new Map();
  for (const g of world.objects.countries.geometries) {
    const code = codeOf(g) ?? `~${g.properties.name}`;
    groups.set(code, [...(groups.get(code) ?? []), g]);
  }
  return new Map([...groups].map(([code, gs]) => [code, { type: 'Feature', id: code, properties: {}, geometry: gs.length > 1 ? tc.merge(world, gs) : tc.feature(world, gs[0]).geometry }]));
}
const feats = features(w50), detailed = features(w10);
for (const c of CODES) if (!feats.has(c)) { console.log('from 10m map:', c); feats.set(c, detailed.get(c)); }
const missing = CODES.filter(c => !feats.get(c));
if (missing.length || new Set(CODES).size !== 197) throw new Error(`Bad country list: ${CODES.length} ${missing}`);

// Overseas parts would make "France" touch Brazil: measure these from their main part only.
const europe = (x, y) => x > -10 && x < 15 && y > 40;
const MAIN_PART = { FR: europe, NL: europe, NZ: (x, y) => y < -33 };
const polys = g => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates);
const points = c => {
  const out = [];
  for (const poly of polys(feats.get(c).geometry)) {
    const [x, y] = poly[0][0];
    if (MAIN_PART[c] && !MAIN_PART[c](x, y)) continue;
    for (const ring of poly) for (const [lon, lat] of ring) {
      const a = lon * Math.PI / 180, b = lat * Math.PI / 180;
      out.push(Math.cos(b) * Math.cos(a), Math.cos(b) * Math.sin(a), Math.sin(b));
    }
  }
  return Float64Array.from(out);
};
const P = CODES.map(points);
const dist = [];
for (let i = 0; i < P.length; i++) for (let j = 0; j < i; j++) {
  let best = -1;
  const A = P[i], B = P[j];
  for (let a = 0; a < A.length; a += 3) for (let b = 0; b < B.length; b += 3) {
    const d = A[a] * B[b] + A[a + 1] * B[b + 1] + A[a + 2] * B[b + 2];
    if (d > best) best = d;
  }
  dist.push(Math.round(6371 * Math.acos(Math.min(1, best))));
}
// Countries inside another one, or whose borders were drawn with different points
const at = (a, b) => { const [i, j] = [CODES.indexOf(a), CODES.indexOf(b)].sort((x, y) => y - x); return i * (i - 1) / 2 + j; };
for (const [a, b] of [['VA', 'IT'], ['SM', 'IT'], ['MC', 'FR'], ['LS', 'ZA']]) dist[at(a, b)] = 0;
dist[at('NA', 'ZW')] = 1; // they come within 200 m but don't touch

let topo = topology({ countries: { type: 'FeatureCollection', features: [...feats.values()] } });
topo = presimplify(topo);
topo = tc.quantize(simplify(topo, quantile(topo, 0.72)), 1e4);

const countries = CODES.map(c => {
  const en = EN[c] ?? enNames.of(c).replace(/ & /g, ' and ').replace(/^St\. /, 'Saint ');
  const fr = FR[c] ?? frNames.of(c);
  const alt = ['en', 'fr'].flatMap(l => iso.getName(c, l, { select: 'all' }) ?? []);
  return { c, en, fr, alt: [...new Set([...(ALIASES[c] ?? []), ...alt])].filter(n => n !== en && n !== fr && !(c === 'CD' && n === 'Congo')), at: centre(c), small: geoArea(feats.get(c)) < 0.00012 };
});
function centre(c) { // middle of the biggest piece, so islands far away don't pull it out to sea
  const box = polys(feats.get(c).geometry).map(p => ({ type: 'Polygon', coordinates: p }));
  const big = box.reduce((m, p) => (geoArea(p) > geoArea(m) ? p : m));
  return geoCentroid(big).map(n => +n.toFixed(2));
}

fs.writeFileSync('data/world.json', JSON.stringify({ topo, countries, dist }));
buildSync({ stdin: { contents: `export { geoOrthographic, geoPath, geoGraticule10, geoDistance, geoInterpolate, geoCircle } from 'd3-geo'; export { feature } from 'topojson-client';`, resolveDir: '.' }, bundle: true, minify: true, format: 'esm', outfile: 'vendor/geo.js' });
for (const [a, b] of [['FR', 'ES'], ['PT', 'BR'], ['GB', 'FR'], ['EG', 'LY'], ['TV', 'FJ'], ['US', 'RU'], ['FR', 'BR'], ['NZ', 'ES'], ['NZ', 'PT'], ['NZ', 'WS'], ['NZ', 'AU'], ['IN', 'LK']]) console.log(a, b, dist[at(a, b)], 'km');
console.log(countries.map(c => `${c.en}/${c.fr}`).join(' | '));
console.log('small:', countries.filter(c => c.small).length, 'max km', dist.reduce((m, d) => Math.max(m, d)));
