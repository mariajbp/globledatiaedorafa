// Where games are kept. Guests (and preview mode): this browser. Maria and Rafael: Firebase.
import { firebaseConfig, players } from './config.js';
import { gameKey, modeOf } from './game.js';

const SDK = 'https://www.gstatic.com/firebasejs/12.0.0';
export const cloudReady = Boolean(firebaseConfig);

const KEY = 'globledatiaedorafa:';
const read = player => { try { return JSON.parse(localStorage.getItem(KEY + player)) ?? {}; } catch { return {}; } };
export const browserStore = {
  async load(player, date, mode) { return read(player)[gameKey(date, mode)]; },
  async save(game) { localStorage.setItem(KEY + game.player, JSON.stringify({ ...read(game.player), [gameKey(game.date, modeOf(game))]: game })); },
  async all(names) { return names.flatMap(p => Object.values(read(p))); },
};

let cloud;
function connect() {
  cloud ??= (async () => {
    const [{ initializeApp }, A, F] = await Promise.all(['app', 'auth', 'firestore'].map(m => import(`${SDK}/firebase-${m}.js`)));
    const app = initializeApp(firebaseConfig);
    const auth = A.getAuth(app), db = F.getFirestore(app);
    await auth.authStateReady();
    return { A, F, auth, db };
  })().catch(e => { cloud = undefined; throw e; });
  return cloud;
}

export const cloudStore = {
  // Which player is already signed in on this device, if any
  async current() {
    const { auth } = await connect();
    return Object.keys(players).find(p => players[p].email === auth.currentUser?.email);
  },
  async signIn(player, password) {
    const { A, auth } = await connect();
    await A.signInWithEmailAndPassword(auth, players[player].email, password);
  },
  async signOut() { const { A, auth } = await connect(); await A.signOut(auth); },
  async load(player, date, mode) {
    const { F, db } = await connect();
    return (await F.getDoc(F.doc(db, 'games', `${player}_${gameKey(date, mode)}`))).data();
  },
  async save(game) {
    const { F, db } = await connect();
    await F.setDoc(F.doc(db, 'games', `${game.player}_${gameKey(game.date, modeOf(game))}`), game);
  },
  // shortcut: reads every game each time the scores open. ~1,500 a year against 50,000 free reads a day.
  async all() {
    const { F, db } = await connect();
    return (await F.getDocs(F.collection(db, 'games'))).docs.map(d => d.data());
  },
};
