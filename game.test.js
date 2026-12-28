import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { browserLang, languages, loginText, text } from './text.js';
import { capitals, capitalsPt } from './data/capitals.js';
import { shapePath } from './shape.js';
import { MODES, answerIndex, gameKey, addDays, dayWinner, distance, neighbours, normalize, openTiles, period, streak, summary, territoryBorder } from './game.js';

const g = (player, date, n, status = 'won') => ({ player, date, guesses: Array(n).fill('FR'), status });
const P = ['maria', 'rafael'], today = '2026-12-23';

test('same day gives the same country, and a round never repeats one', () => {
  assert.equal(answerIndex(today, 197), answerIndex(today, 197));
  let day = '2026-01-01';
  while (Math.round(Date.parse(day) / 864e5) % 197) day = addDays(day, 1);
  const seen = new Set();
  for (let i = 0; i < 197; i++) seen.add(answerIndex(addDays(day, i), 197));
  assert.equal(seen.size, 197);
});

test('day winner', () => {
  const d = '2026-12-21';
  assert.equal(dayWinner([g('maria', d, 3), g('rafael', d, 5)], P, d, today), 'maria');
  assert.equal(dayWinner([g('maria', d, 4), g('rafael', d, 4)], P, d, today), 'tie');
  assert.equal(dayWinner([g('maria', d, 1, 'lost'), g('rafael', d, 40)], P, d, today), 'rafael');
  assert.equal(dayWinner([g('maria', d, 2, 'playing'), g('rafael', d, 9)], P, d, today), 'rafael');
  assert.equal(dayWinner([g('maria', d, 2, 'lost')], P, d, today), null);
  assert.equal(dayWinner([g('maria', today, 2)], P, today, today), 'pending');
});

test('weeks run Monday to Sunday and months handle year ends', () => {
  assert.deepEqual(period('week', 0, today), { start: '2026-12-21', end: '2026-12-27' });
  assert.deepEqual(period('week', 0, '2026-12-27'), { start: '2026-12-21', end: '2026-12-27' });
  assert.deepEqual(period('month', 1, today), { start: '2027-01-01', end: '2027-01-31' });
  assert.deepEqual(period('month', -10, today), { start: '2026-02-01', end: '2026-02-28' });
});

test('streak and summary', () => {
  const games = [g('maria', '2026-12-20', 3), g('maria', '2026-12-21', 5), g('maria', '2026-12-22', 2), g('rafael', '2026-12-21', 4), g('rafael', '2026-12-22', 7, 'lost')];
  assert.equal(streak(games.filter(x => x.player === 'maria'), today), 3);
  const s = summary(games, P, period('week', 0, today), today);
  assert.equal(s.stats.maria.days, 1);
  assert.equal(s.stats.rafael.days, 1);
  assert.equal(s.stats.maria.average, 3.5);
  assert.equal(s.stats.rafael.streak, 0);
});

test('map data: every name is unique and distances are sane', () => {
  const w = JSON.parse(fs.readFileSync(new URL('./data/world.json', import.meta.url)));
  const owner = new Map();
  for (const c of w.countries) for (const n of [c.en, c.fr, c.pt, ...c.alt]) {
    const k = normalize(n);
    assert.ok(!owner.has(k) || owner.get(k) === c.c, `${n} means both ${owner.get(k)} and ${c.c}`);
    owner.set(k, c.c);
  }
  const i = c => w.countries.findIndex(x => x.c === c);
  assert.equal(distance(w.dist, i('FR'), i('ES')), 0);
  assert.equal(distance(w.dist, i('ES'), i('FR')), 0);
  assert.ok(distance(w.dist, i('PT'), i('NZ')) > 15000);
  assert.equal(w.dist.length, 197 * 196 / 2);
  assert.equal(new Set(w.topo.objects.countries.geometries.map(x => x.id)).size, w.topo.objects.countries.geometries.length);
});

test('capitals: one per country, unique names, separate daily answer', () => {
  const w = JSON.parse(fs.readFileSync(new URL('./data/world.json', import.meta.url)));
  assert.deepEqual(Object.keys(capitals).sort(), w.countries.map(c => c.c).sort());
  const owner = new Map();
  for (const [c, [en, fr, lat, lon, ...alt]] of Object.entries(capitals)) {
    assert.ok(Math.abs(lat) <= 90 && Math.abs(lon) <= 180);
    for (const n of [en, fr, ...alt, ...(capitalsPt[c] ?? [])]) {
      const k = normalize(n);
      assert.ok(!owner.has(k) || owner.get(k) === c, `${n} means both ${owner.get(k)} and ${c}`);
      owner.set(k, c);
    }
  }
  let same = 0;
  for (let i = 0; i < 100; i++) same += answerIndex(addDays(today, i), 197) === answerIndex(addDays(today, i), 197, 'capitals');
  assert.ok(same < 5);
  assert.notEqual(gameKey(today, 'capitals'), gameKey(today, 'countries'));
});

test('shapes: every possible answer can be drawn, without far territories', () => {
  const w = JSON.parse(fs.readFileSync(new URL('./data/world.json', import.meta.url)));
  for (const { c, small } of w.countries) if (!small) assert.match(shapePath(w, c), /^M[^a-z]+Z$/, c);
  const pieces = c => shapePath(w, c).split('M').length - 1;
  const all = c => w.topo.objects.countries.geometries.find(g => g.id === c).arcs.length;
  assert.ok(pieces('FR') < all('FR')); // no French Guiana
  assert.ok(pieces('US') < all('US')); // no Alaska
  assert.equal(pieces('ID'), all('ID')); // islands in a chain all stay
  assert.equal(new Set(MODES.map(m => gameKey(today, m))).size, MODES.length);
  assert.equal(gameKey(today, 'countries'), today); // old games keep their names
  assert.equal(gameKey(today, 'capitals'), `${today}_capitals`);
  for (const l of Object.values(text)) for (const v of Object.values(l)) if (v.countries) assert.deepEqual(Object.keys(v), MODES);
});

test('flags: a picture for every country, and one more tile per guess until all are open', () => {
  const w = JSON.parse(fs.readFileSync(new URL('./data/world.json', import.meta.url)));
  for (const { c } of w.countries) assert.ok(fs.existsSync(new URL(`./flags/${c}.svg`, import.meta.url)), c);
  for (let answer = 0; answer < 197; answer++) for (let n = 0; n < 9; n++) {
    const open = openTiles(answer, n);
    assert.equal(new Set(open).size, Math.min(6, n + 1));
    assert.ok(open.every(t => t >= 0 && t < 6));
  }
});

test('neighbours: borders are right, and territory borders are free', () => {
  const w = JSON.parse(fs.readFileSync(new URL('./data/world.json', import.meta.url)));
  const codes = w.countries.map(c => c.c), of = c => neighbours(w.dist, codes.indexOf(c), codes.length).map(i => codes[i]).sort().join();
  assert.equal(of('PT'), 'ES');
  assert.equal(of('ES'), 'AD,FR,PT');
  assert.equal(of('FR'), 'AD,BE,CH,DE,ES,IT,LU,MC');
  assert.equal(of('ZW'), 'BW,MZ,ZA,ZM');
  assert.equal(of('JP'), '');
  assert.equal(of('CN').split(',').length, 14);
  assert.ok(territoryBorder('MA', 'ES') && territoryBorder('ES', 'MA') && !territoryBorder('ES', 'FR'));
  for (const c of codes) for (const n of of(c).split(',')) assert.ok(!territoryBorder(c, n), `${c}-${n} is both`);
});

test('language follows the browser, and every language has every text', () => {
  assert.equal(browserLang(['fr-CH', 'de']), 'fr');
  assert.equal(browserLang(['pt-BR']), 'pt');
  assert.equal(browserLang(['ja', 'fr']), 'fr');
  assert.equal(browserLang(['ja']), 'en');
  assert.equal(browserLang([]), 'en');
  for (const all of [text, loginText]) {
    assert.deepEqual(Object.keys(all), Object.keys(languages));
    for (const l of Object.values(all)) assert.deepEqual(Object.keys(l), Object.keys(all.en));
  }
});
