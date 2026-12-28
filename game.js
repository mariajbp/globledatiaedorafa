// Game rules and statistics. No page or database code here, so it can be tested with `npm test`.

export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const toDate = key => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (key, n) => { const d = toDate(key); d.setDate(d.getDate() + n); return dayKey(d); };
const dayNumber = key => { const [y, m, d] = key.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };

export const MODES = ['countries', 'capitals', 'shapes', 'flags', 'neighbours'];
const SEEDS = { countries: 20261223, capitals: 77001, shapes: 31337, flags: 90210, neighbours: 5150 }; // changing one changes today's answer

// Same date and mode = same answer for everyone. Each round of `n` days uses every country once, in a shuffled order.
export function answerIndex(key, n, mode = 'countries') {
  const day = dayNumber(key), round = Math.floor(day / n);
  let seed = round * 7919 + SEEDS[mode];
  const random = () => { // mulberry32
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  return order[day % n];
}

// Flag game: which of the 6 tiles (3 across, 2 down) are open. One at the start and one more per guess, far apart
// first. The starting tile depends on the answer, so it changes from day to day but is the same for everyone.
export const openTiles = (answer, guesses) => [0, 5, 1, 3, 2, 4].map(t => (t + answer) % 6).slice(0, guesses + 1);

// Positions of the countries that share a border with this one
export const neighbours = (dist, i, n) => Array.from({ length: n }, (_, j) => j).filter(j => j !== i && distance(dist, i, j) === 0);
// Borders that only exist through a small or faraway territory (Ceuta, French Guiana, Gibraltar, Saint Martin,
// Akrotiri, Hans Island). The map doesn't count them, so in the neighbours game these guesses are free.
const TERRITORIES = ['ES-MA', 'BR-FR', 'FR-SR', 'ES-GB', 'FR-NL', 'CY-GB', 'CA-DK'];
export const territoryBorder = (a, b) => TERRITORIES.includes([a, b].sort().join('-'));

// Countries games have no mode saved; the others do.
export const modeOf = game => game.mode ?? 'countries';
export const gameKey = (date, mode) => (mode === 'countries' ? date : `${date}_${mode}`);

export function distance(dist, a, b) {
  if (a === b) return 0;
  const [hi, lo] = a > b ? [a, b] : [b, a];
  return dist[hi * (hi - 1) / 2 + lo];
}

export const normalize = s =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

// kind: 'week' (Monday to Sunday) or 'month'. offset 0 = current, -1 = previous...
export function period(kind, offset, today) {
  const d = toDate(today);
  if (kind === 'week') {
    const start = addDays(today, -((d.getDay() + 6) % 7) + offset * 7);
    return { start, end: addDays(start, 6) };
  }
  return { start: dayKey(new Date(d.getFullYear(), d.getMonth() + offset, 1)), end: dayKey(new Date(d.getFullYear(), d.getMonth() + offset + 1, 0)) };
}

// Fewest guesses wins; same number is a tie; giving up or not playing never wins.
// Returns a player, 'tie', null (nobody found it) or 'pending' (today, and somebody can still play).
export function dayWinner(games, players, date, today) {
  const day = players.map(p => games.find(g => g.player === p && g.date === date));
  if (date >= today && day.some(g => !g || g.status === 'playing')) return 'pending';
  const won = day.filter(g => g?.status === 'won');
  if (!won.length) return null;
  const best = Math.min(...won.map(g => g.guesses.length));
  const top = won.filter(g => g.guesses.length === best);
  return top.length > 1 ? 'tie' : top[0].player;
}

export function summary(games, players, { start, end }, today) {
  const inPeriod = games.filter(g => g.date >= start && g.date <= end);
  const dates = [...new Set(inPeriod.filter(g => g.status !== 'playing').map(g => g.date))].sort().reverse();
  const winners = Object.fromEntries(dates.map(d => [d, dayWinner(inPeriod, players, d, today)]));
  const stats = Object.fromEntries(players.map(p => {
    const counts = inPeriod.filter(g => g.player === p && g.status === 'won').map(g => g.guesses.length);
    return [p, {
      days: dates.filter(d => winners[d] === p).length,
      found: counts.length,
      average: counts.length ? counts.reduce((a, b) => a + b) / counts.length : null,
      best: counts.length ? Math.min(...counts) : null,
      streak: streak(games.filter(g => g.player === p), today),
    }];
  }));
  return { dates, winners, stats };
}

// Days in a row with the country found, up to today (or yesterday if today isn't finished yet).
export function streak(games, today) {
  const status = new Map(games.map(g => [g.date, g.status]));
  let day = today, n = 0;
  if (!status.has(today) || status.get(today) === 'playing') day = addDays(today, -1);
  while (status.get(day) === 'won') { n++; day = addDays(day, -1); }
  return n;
}
