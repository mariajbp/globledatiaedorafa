import { players } from './config.js';
import { MODES, answerIndex, dayKey, dayWinner, distance, modeOf, neighbours, normalize, openTiles, period, summary, territoryBorder } from './game.js';
import { capitals, capitalsPt } from './data/capitals.js';
import { geoDistance } from './vendor/geo.js';
import { browserStore, cloudReady, cloudStore } from './store.js';
import { createGlobe } from './globe.js';
import { shapePath } from './shape.js';
import { browserLang, languages, locale, loginText, text } from './text.js';
import { standArt, starArt, starPolygon } from './art.js';

const app = document.getElementById('app');
const world = fetch('data/world.json').then(r => { if (!r.ok) throw new Error(`Map: ${r.status}`); return r.json(); });
world.catch(() => {}); // shown when a game starts

// Who is playing: { id, store }. Guests never touch the database.
let me, globe, screen = 0;
let mode = 'countries'; // or another one of MODES
const t = () => text[lang];
const rivals = Object.keys(players);
// The browser's language, until somebody picks another one here
const LANG = 'globledatiaedorafa:lang';
let lang = Object.hasOwn(languages, localStorage.getItem(LANG) ?? '') ? localStorage.getItem(LANG) : browserLang();

document.documentElement.style.setProperty('--star', `polygon(${starPolygon})`);

// Tiny element builder: text is always set as text, never as HTML
function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else if (v === true) node.setAttribute(k, '');
    else if (v !== false && v != null) node.setAttribute(k, v);
  }
  node.append(...children.flat().filter(c => c != null && c !== false));
  return node;
}
// Only for the drawings in art.js
const art = markup => { const box = document.createElement('template'); box.innerHTML = markup; return box.content.firstChild; };
const logo = tag => el(tag, { class: 'logo', 'aria-label': 'globledatiaedorafa' }, ['globle', 'da', 'tia', 'e', 'do', 'rafa'].map(w => el('i', { 'aria-hidden': 'true' }, w)));

// Replaces the page. Returns a check that tells late answers whether their screen is still open.
function open(...content) {
  globe?.destroy();
  globe = undefined;
  document.documentElement.lang = lang;
  app.replaceChildren(...content);
  scrollTo(0, 0);
  const mine = ++screen;
  return () => mine === screen;
}

// Small EN / FR / PT menu. `again` draws the current page in the new language.
function langButton(again) {
  return el('select', { class: 'lang', 'aria-label': 'Language / Langue / Língua', onchange: e => {
    lang = e.target.value;
    localStorage.setItem(LANG, lang);
    again();
    document.querySelector('.lang')?.focus();
  } }, Object.entries(languages).map(([l, name]) => el('option', { value: l, selected: l === lang, 'aria-label': name }, l.toUpperCase())));
}

/* ---------- Login ---------- */

function login() {
  me = undefined;
  const L = loginText[lang];
  mode = 'countries';
  const star = id => {
    const p = players[id];
    return el('button', { class: `player ${id}`, onclick: () => choose(id) },
      el('div', { class: 'star' }, art(starArt(id === 'rafa' ? 'dots' : 'stripes')),
        el('span', { 'aria-hidden': 'true' }, p.name[0]),
        el('img', { src: p.photo, alt: '', onerror: e => e.target.remove() })),
      el('b', {}, p.name));
  };
  open(el('div', { class: 'login' }, langButton(login),
    logo('h1'),
    el('h2', {}, L.who),
    el('div', { class: 'stars' }, rivals.map(star)),
    el('button', { class: 'guest', onclick: () => enter('guest') }, L.guest),
    !cloudReady && el('p', { class: 'preview' }, 'Preview mode: Firebase isn’t connected yet, so there are no passwords and scores stay in this browser.')));
}

async function choose(id) {
  if (!cloudReady) return enter(id);
  const here = screen;
  let signedIn;
  try { signedIn = await cloudStore.current(); } catch { /* the password form will show the problem */ }
  if (here !== screen || document.querySelector('dialog')) return;
  if (signedIn === id) return enter(id);
  const L = loginText[lang];

  const input = el('input', { id: 'password', type: 'password', autocomplete: 'current-password', autocapitalize: 'off', spellcheck: 'false', required: true });
  const show = on => {
    input.type = on ? 'text' : 'password';
    eye.textContent = on ? L.hide : L.show;
    eye.setAttribute('aria-label', on ? L.hideLabel : L.showLabel);
  };
  const eye = el('button', { class: 'eye', type: 'button', 'aria-label': L.showLabel, onclick: () => { show(input.type === 'password'); input.focus(); } }, L.show);
  const error = el('p', { class: 'error', role: 'alert' });
  const go = el('button', { class: 'btn' }, L.play);
  const dialog = el('dialog', { 'aria-labelledby': 'who', onclose: () => dialog.remove() },
    el('form', {
      onsubmit: async e => {
        e.preventDefault();
        go.disabled = true;
        show(false); // hidden again, so browsers save it as a password
        error.textContent = '';
        try {
          await cloudStore.signIn(id, input.value);
          if (dialog.isConnected) enter(id);
        } catch (err) {
          console.error(err);
          error.textContent = /credential|password|user-not-found/.test(err.code) ? L.wrong
            : err.code === 'auth/too-many-requests' ? L.tooMany
            : L.offline;
          input.select();
        }
        go.disabled = false;
      },
    },
    el('h2', { id: 'who' }, L.hi(players[id].name)),
    el('input', { type: 'text', autocomplete: 'username', value: id, hidden: true, readonly: true }),
    el('div', { class: 'field' }, el('label', { for: 'password' }, L.password), el('div', { class: 'secret' }, input, eye)), error,
    el('div', { class: 'row' }, go, el('button', { class: 'btn plain', type: 'button', onclick: () => dialog.close() }, L.back))));
  app.append(dialog);
  dialog.showModal();
  input.focus();
}

function enter(id) {
  const guest = id === 'guest';
  me = {
    id, guest,
    store: guest || !cloudReady ? browserStore : cloudStore,
  };
  play();
}

async function leave() {
  if (me.store === cloudStore) await cloudStore.signOut().catch(console.error);
  login();
}

function topBar(current, again) {
  return el('header', { class: 'top' }, logo('div'),
    el('nav', {},
      current === 'scores'
        ? el('button', { class: 'link', onclick: play }, t().play)
        : el('button', { class: 'link', onclick: () => scores() }, me.guest ? t().myScores : t().scores),
      el('button', { class: 'link', onclick: leave }, t().leave)),
    langButton(again));
}

// Countries | Capitals | Shapes | Flags | Neighbours
function modeSwitch(again) {
  return el('div', { class: 'modes', role: 'group', 'aria-label': t().which }, MODES.map(m =>
    el('button', { 'aria-pressed': String(mode === m), onclick: () => { if (mode !== m) { mode = m; again(); } } }, t()[m])));
}

// What can be guessed: every country, or every capital. Both use the country code as id.
function placesFor(countries) {
  return mode !== 'capitals' ? countries : countries.map(({ c, en, fr, pt }) => {
    const [capEn, capFr, lat, lon, ...alt] = capitals[c];
    const [capPt = capEn, ...altPt] = capitalsPt[c] ?? [];
    return { c, en: capEn, fr: capFr, pt: capPt, alt: [...alt, ...altPt], at: [lon, lat], sub: { en, fr, pt } };
  });
}
const fullName = (p, lang) => (p.sub ? `${p[lang]} (${p.sub[lang]})` : p[lang]);

function failed(again) {
  open(topBar('play', again), el('div', { class: 'scores' },
    el('p', { role: 'alert' }, t().loadFailed), el('div', {}, el('button', { class: 'btn', onclick: again }, t().retry))));
}

/* ---------- Game ---------- */

// Distance colours: [km, colour]. Between two steps the colour blends from one to the other.
const SCALE = [
  [0, [226, 0, 26]],        // red
  [2000, [255, 122, 24]],   // orange
  [4000, [255, 226, 40]],   // yellow
  [7000, [36, 190, 84]],    // green
  [10500, [52, 72, 255]],   // blue
  [14500, [0, 0, 0]],       // black: only very far
];
function heat(km) {
  const next = SCALE.findIndex(([limit]) => km < limit);
  if (next < 0) return 'rgb(0,0,0)';
  const [from, a] = SCALE[next - 1], [to, b] = SCALE[next], x = (km - from) / (to - from);
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * x)).join()})`;
}
const FOUND = 'rgb(255,92,214)'; // pink: not on the scale, so it can only mean "found"
const ASKED = 'rgb(196,184,255)', MISSED = 'rgb(122,31,31)'; // neighbours game: the country shown, and what was not found
// Black or white text, whichever is easier to read on that colour
const inkOn = color => { const [r, g, b] = color.match(/\d+/g); return r * 0.299 + g * 0.587 + b * 0.114 > 105 ? '#000' : '#fff'; };

// Small bar that explains the colours
function legend() {
  const end = SCALE.at(-1)[0], km = n => `${n.toLocaleString(locale[lang])} km`;
  const steps = SCALE.map(([at, c]) => `rgb(${c.join()}) ${(at / end) * 100}%`);
  return el('div', { class: 'legend' }, el('span', {}, km(0)), el('i', { style: `background:linear-gradient(90deg,${steps.join()})` }), el('span', {}, `${km(end)}+`));
}

// Bars and dots like the ones on the login stars, falling once over the page
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = ['lavender', 'orange', 'blue', 'green', 'yellow'], some = (a, b) => a + Math.random() * (b - a);
  const box = el('div', { class: 'confetti', 'aria-hidden': 'true' }, Array.from({ length: 120 }, (_, i) =>
    el('i', { class: i % 2 ? 'dot' : null, style: `left:${some(0, 100)}%;background:var(--${colors[i % colors.length]})` })));
  document.body.append(box);
  for (const bit of box.children) bit.animate(
    [{ transform: 'translateY(-5vh)' }, { transform: `translate(${some(-15, 15)}vw, 110vh) rotate(${some(-900, 900)}deg)` }],
    { duration: some(1800, 3500), delay: some(0, 700), easing: 'cubic-bezier(.3, .2, .7, 1)', fill: 'both' });
  setTimeout(() => box.remove(), 4300);
}

async function play() {
  const date = dayKey();
  const active = open(topBar('play', play), el('p', { class: 'scores' }, t().loading));
  let data, game;
  try {
    [data, game] = await Promise.all([world, me.store.load(me.id, date, mode)]);
  } catch (e) {
    console.error(e);
    // A failed map download is remembered, so start clean
    if (active()) failed(() => world.then(play, () => location.reload()));
    return;
  }
  if (!active()) return;
  game ??= { player: me.id, date, guesses: [], status: 'playing', ...(mode !== 'countries' && { mode }) };

  const { dist } = data, kind = mode, cities = kind === 'capitals', shapes = kind === 'shapes', flags = kind === 'flags', around = kind === 'neighbours';
  const countries = placesFor(data.countries);
  const L = t();
  // On this map the smallest countries are blocks of a few points, so they are never the shape to find
  // With fewer than two neighbours there would be nothing to compete on
  const pool = [...countries.keys()].filter(i => (shapes ? !countries[i].small : !around || neighbours(dist, i, countries.length).length > 1));
  const answer = pool[answerIndex(date, pool.length, kind)];
  // What has to be guessed to win. In the neighbours game the answer itself is shown.
  const goals = around ? neighbours(dist, answer, countries.length) : [answer];
  const index = new Map(countries.map((c, i) => [c.c, i]));
  const names = new Map(countries.flatMap(c => [c.en, c.fr, c.pt, ...c.alt].map(n => [normalize(n), c])));
  const byName = [...countries].sort((a, b) => a[lang].localeCompare(b[lang], lang));
  const km = c => (cities ? Math.round(6371 * geoDistance(countries[index.get(c)].at, countries[answer].at)) : distance(dist, index.get(c), answer));
  const showKm = n => (n === 0 && !cities ? L.border : `${n.toLocaleString(locale[lang])} km`);
  const hit = c => goals.includes(index.get(c));
  const colors = new Map(), route = [];

  const canvas = el('canvas', { role: 'img', 'aria-label': L.globe });
  // Shapes and flags show a picture instead of the globe
  const tiles = Array.from({ length: 6 }, () => el('i'));
  const picture = shapes ? el('div', { class: 'globe shape', role: 'img', 'aria-label': L.shape },
    art(`<svg viewBox="0 0 100 100"><path fill-rule="evenodd" d="${shapePath(data, countries[answer].c)}"/></svg>`))
    : flags && el('div', { class: 'globe flag', role: 'img', 'aria-label': L.flag },
      el('img', { src: `flags/${countries[answer].c}.svg`, alt: '', onerror: () => { if (here === screen) failed(play); } }), tiles);
  const message = el('p', { class: 'message', role: 'status' });
  const task = around && el('h2', { class: 'task', role: 'status' });
  const saveError = el('p', { class: 'error', role: 'alert' });
  const list = el('ol', { class: 'guesses', 'aria-label': L.results });
  const input = el('input', { type: 'text', placeholder: L.placeholder[kind], 'aria-label': L.placeholder[kind], autocomplete: 'off', autocapitalize: 'words', spellcheck: 'false', role: 'combobox', 'aria-expanded': 'false', 'aria-controls': 'options', 'aria-autocomplete': 'list', maxlength: 60 });
  const options = el('ul', { class: 'options', id: 'options', role: 'listbox', hidden: true });
  const form = el('form', { class: 'guess', onsubmit: submit }, el('div', {}, input, options), el('button', { class: 'btn' }, L.guess));
  const giveUp = el('button', { class: 'link', onclick: askGiveUp }, L.giveUp);
  const done = el('section', { class: 'done', hidden: true });

  open(topBar('play', play), el('div', { class: 'game' }, modeSwitch(play),
    picture || el('div', { class: 'globe' }, art(standArt), canvas, el('div', { class: 'zoom' },
      el('button', { 'aria-label': L.zoomIn, onclick: () => globe.zoom(1.5) }, '+'),
      el('button', { 'aria-label': L.zoomOut, onclick: () => globe.zoom(1 / 1.5) }, '−'))),
    el('div', { class: 'side' }, task, done, form, message, saveError, legend(), list, el('div', {}, giveUp))));
  const here = screen;
  if (!picture) globe = createGlobe(canvas, data, colors, cities && new Map(countries.map(c => [c.c, c.at])), route);
  message.textContent = game.guesses.length ? '' : L.start[kind];
  refresh();
  if (around) { globe.show(countries[answer].at); globe.zoom(2); }
  else if (game.guesses.length) globe?.show(countries[index.get(game.guesses.at(-1))].at);
  if (game.status !== 'playing') finish();
  else if (matchMedia('(hover: hover)').matches) input.focus();

  /* suggestions */
  let matches = [], picked = -1;
  function suggest() {
    const q = normalize(input.value);
    const starts = [], contains = [];
    if (q) for (const c of byName) {
      const n = normalize(c[lang]);
      if (n.startsWith(q)) starts.push(c); else if (n.includes(` ${q}`)) contains.push(c);
    }
    matches = [...starts, ...contains].slice(0, 5);
    picked = -1;
    drawOptions();
  }
  function drawOptions() {
    options.replaceChildren(...matches.map((c, i) => el('li', {
      role: 'option', id: `option-${i}`, 'aria-selected': String(i === picked),
      onpointerdown: e => e.preventDefault(), // keep the keyboard open on phones
      onclick: () => { input.value = c[lang]; guess(c); },
    }, c[lang])));
    options.hidden = !matches.length;
    input.setAttribute('aria-expanded', String(!!matches.length));
    if (picked >= 0) input.setAttribute('aria-activedescendant', `option-${picked}`); else input.removeAttribute('aria-activedescendant');
  }
  function closeOptions() { matches = []; picked = -1; drawOptions(); }
  input.addEventListener('input', suggest);
  input.addEventListener('blur', closeOptions);
  input.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeOptions();
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && matches.length) {
      e.preventDefault();
      picked = (picked + (e.key === 'ArrowDown' ? 1 : picked < 0 ? 0 : -1) + matches.length) % matches.length;
      drawOptions();
    }
  });

  function submit(e) {
    e.preventDefault();
    if (!normalize(input.value)) return;
    const c = matches[picked] ?? names.get(normalize(input.value)) ?? (matches.length === 1 ? matches[0] : null);
    if (c) guess(c); else message.textContent = L.unknown[kind];
  }

  /* moves */
  function guess(c) {
    closeOptions();
    if (game.status !== 'playing') return;
    if (dayKey() !== date) return play(); // midnight passed: this country is over
    input.value = '';
    if (matchMedia('(pointer: coarse)').matches) input.blur(); // close the phone keyboard to show the globe
    if (game.guesses.includes(c.c)) { message.textContent = L.already(c[lang]); return; }
    if (around && index.get(c.c) === answer) { message.textContent = L.itself(c[lang]); return; }
    if (around && territoryBorder(c.c, countries[answer].c)) { message.textContent = L.territory(c[lang]); return; }
    const guesses = [...game.guesses, c.c], won = goals.every(i => guesses.includes(countries[i].c));
    game = { ...game, guesses, status: won ? 'won' : 'playing' };
    message.textContent = won ? '' : km(c.c) === 0 && !cities ? L.touching(c[lang]) : L.away(c[lang], showKm(km(c.c)));
    changed();
    globe?.show(around ? countries[answer].at : c.at);
    if (won) confetti();
  }
  function askGiveUp() {
    const dialog = el('dialog', { 'aria-labelledby': 'sure', onclose: () => dialog.remove() },
      el('form', { method: 'dialog' }, el('h2', { id: 'sure' }, L.sure[kind]), el('div', { class: 'row' },
        el('button', { class: 'btn' }, L.keep),
        el('button', { class: 'btn plain', onclick: () => {
          if (dayKey() !== date) return play();
          game = { ...game, status: 'lost' };
          message.textContent = '';
          changed();
          globe?.show(countries[answer].at);
        } }, L.giveUp))));
    app.append(dialog);
    dialog.showModal();
  }
  function changed() {
    refresh();
    const saving = save();
    if (game.status !== 'playing') finish(saving);
  }
  async function save() {
    saveError.textContent = '';
    try { await me.store.save(game); } catch (e) {
      console.error(e);
      saveError.replaceChildren(L.notSaved, ' ', el('button', { class: 'link', onclick: save }, L.retry));
    }
  }

  function refresh() {
    colors.clear();
    for (const c of game.guesses) colors.set(c, hit(c) ? FOUND : heat(km(c)));
    if (around) {
      colors.set(countries[answer].c, ASKED);
      const found = game.guesses.filter(hit).length;
      task.textContent = L.task(countries[answer][lang], found, goals.length);
    }
    if (game.status === 'lost') for (const i of goals) if (!game.guesses.includes(countries[i].c)) colors.set(countries[i].c, around ? MISSED : FOUND);
    if (!around) route.splice(0, route.length, ...game.guesses.map(c => ({ at: countries[index.get(c)].at, color: colors.get(c) })));
    globe?.draw();
    if (picture) picture.classList.toggle('found', game.status !== 'playing');
    const open = openTiles(answer, game.guesses.length);
    tiles.forEach((tile, i) => tile.classList.toggle('open', game.status !== 'playing' || open.includes(i)));
    const last = game.guesses.at(-1);
    list.replaceChildren(...[...game.guesses].sort((a, b) => hit(b) - hit(a) || km(a) - km(b)).map(c => {
      const country = countries[index.get(c)];
      return el('li', { class: c === last ? 'last' : null }, el(picture ? 'div' : 'button', { onclick: () => globe?.show(country.at) },
        el('span', { class: 'pill', style: `background:${colors.get(c)};color:${inkOn(colors.get(c))}` }, country[lang]),
        cities && el('span', { class: 'sub' }, country.sub[lang]),
        el('span', { class: 'km' }, hit(c) ? '★' : showKm(km(c)))));
    }));
  }

  async function finish(saving) {
    form.hidden = giveUp.hidden = message.hidden = true;
    // The other games of today, unless they are finished too
    const next = MODES.filter(m => m !== kind).map(m => {
      const button = el('button', { class: 'btn plain', hidden: true, onclick: () => { mode = m; play(); } }, L.playOther[m]);
      me.store.load(me.id, date, m).then(g => { button.hidden = Boolean(g && g.status !== 'playing'); }, console.error);
      return button;
    });
    const rival = el('p', {}), verdict = el('p', { class: 'win-text' });
    done.replaceChildren(
      el('h2', {}, game.status === 'won' ? L.won(game.guesses.length) : L.lost),
      el('p', {}, L.itWas[kind](goals.map(i => fullName(countries[i], lang)).sort((a, b) => a.localeCompare(b, lang)).join(', '))), rival, verdict,
      el('p', {}, L.tomorrow),
      el('div', { class: 'row' }, el('button', { class: 'btn', onclick: () => scores() }, me.guest ? L.myScores : L.scores), next));
    done.hidden = false;
    done.classList.toggle('lost', game.status === 'lost');
    if (me.guest) return;
    const other = rivals.find(p => p !== me.id), name = players[other].name;
    try {
      const theirs = await me.store.load(other, date, kind);
      if (here !== screen) return;
      rival.textContent = theirs?.status === 'won' ? L.rivalWon(name, theirs.guesses.length) : theirs?.status === 'lost' ? L.rivalLost(name) : L.rivalWaiting(name);
      const winner = dayWinner([game, theirs].filter(Boolean), rivals, date, date);
      verdict.textContent = winner === me.id ? L.youWin : winner === other ? L.youLose(name) : winner === 'tie' ? L.tie : '';
    } catch (e) { console.error(e); }
    await saving;
  }
}

/* ---------- Scores ---------- */

async function scores() {
  const L = t(), today = dayKey();
  const who = me.guest ? ['guest'] : rivals;
  const active = open(topBar('scores', scores), el('p', { class: 'scores' }, L.loading));
  let games;
  try { games = await me.store.all(who); } catch (e) {
    console.error(e);
    if (active()) failed(() => scores());
    return;
  }
  if (!active()) return;
  games = games.filter(g => modeOf(g) === mode);
  const found = L.found[mode];

  const iDone = games.some(g => g.player === me.id && g.date === today && g.status !== 'playing');
  // Nothing about today until you have finished it yourself
  const visible = games.filter(g => iDone || g.date !== today);
  const first = games.reduce((m, g) => (g.date < m ? g.date : m), today);
  const day = (key, opts) => new Date(`${key}T12:00`).toLocaleDateString(locale[lang], opts);
  const page = el('div', { class: 'scores' });
  let kind = 'week', offset = 0;
  open(topBar('scores', scores), page);
  draw();

  function draw() {
    const span = period(kind, offset, today);
    const { stats } = summary(visible, who, span, today);
    const [a, b] = who;
    const title = me.guest ? L.alone : stats[a].days === stats[b].days ? L.level : L.ahead(players[stats[a].days > stats[b].days ? a : b].name);
    const label = kind === 'month' ? day(span.start, { month: 'long', year: 'numeric' })
      : `${day(span.start, { day: 'numeric', month: 'short' })} – ${day(span.end, { day: 'numeric', month: 'short' })}`;
    const tab = k => el('button', { class: 'btn plain', 'aria-pressed': String(kind === k), onclick: () => { kind = k; offset = 0; draw(); } }, L[k]);
    const move = (n, name, sign, off) => el('button', { class: 'link', 'aria-label': name, disabled: off, onclick: () => { offset += n; draw(); } }, sign);
    const head = el('thead', {}, el('tr', {}, el('td', {}), who.map(p => el('th', { scope: 'col', class: `p-${p}` }, !me.guest && el('span', { class: 'pill' }, players[p].name)))));
    const row = (key, show = v => v ?? '–', cls) => el('tr', { class: cls }, el('th', { scope: 'row' }, key === 'found' ? found : L[key]), who.map(p => el('td', {}, String(show(stats[p][key])))));
    page.replaceChildren(
      modeSwitch(scores),
      el('h1', {}, title),
      el('div', { class: 'tabs' }, el('div', { class: 'row' }, tab('week'), tab('month')),
        el('div', { class: 'when' }, move(-1, L.previous, '‹', span.start <= first), el('span', {}, label), move(1, L.next, '›', offset === 0))),
      el('div', { class: 'sheet' }, el('table', {}, head, el('tbody', {},
        !me.guest && row('days', undefined, 'top-row'),
        row('found'), row('average', v => v?.toLocaleString(locale[lang], { maximumFractionDigits: 1 }) ?? '–'), row('best'),
        offset === 0 && row('streak')))));
  }
}

login();
