# globledatiaedorafa

Two games a day: a mystery **country** and a mystery **capital**. The redder your guess, the closer you are. Fewest guesses wins the day. Each game has its own scores.

- **Maria** and **Rafael** sign in, and their games are saved in Firebase. Rafael's account starts in French.
- **Guests** play in English, and their games stay in their own browser.
- Same number of guesses is a tie. Giving up never wins. If only one of you finds the answer, that person wins the day.

## Photos

Put two square photos here (JPG, the face in the middle, about 800 × 800):

- `img/maria.jpg`
- `img/rafael.jpg`

The site is public, so anyone with the link can see them. iPhone HEIC photos must be exported as JPG first.

## Connect Firebase (free Spark plan)

1. At <https://console.firebase.google.com> create a project. Google Analytics isn't needed.
2. **Authentication → Sign-in method**: enable **Email/Password**.
3. **Authentication → Users → Add user**, twice, with a password you choose for each:
   - `maria@players.example.com`
   - `rafael@players.example.com`

   These aren't real mailboxes. In the game you only click your star and type the password.
4. **Authentication → Settings → User actions**: turn off **Enable create (sign-up)**.
5. **Firestore Database → Create database**, in production mode. Pick a location near you.
6. **Firestore → Rules**: replace everything with the contents of `firestore.rules`, then **Publish**.
7. **Project settings → Your apps → Web (`</>`)**: register an app and copy the `firebaseConfig` object into `config.js`, replacing `null`.

The config is meant to be public. The rules are what protect the scores. Never put a password in this folder.

Forgot a password? Delete the user in Firebase and add it again with the same email. The scores are kept.

## Put it on GitHub Pages

Push this folder to a GitHub repository, then **Settings → Pages → Deploy from a branch → main / (root)**.

## Run it on your computer

    python3 -m http.server 4173

Then open <http://localhost:4173>. `npm test` checks the rules and scores (Node needed). `npm install && npm run build` rebuilds the map, only needed if you change countries or their names. Capitals are in `data/capitals.js` and need no rebuild.

Map: Natural Earth, through world-atlas. Fonts: Bagel Fat One and Figtree (SIL Open Font License).
