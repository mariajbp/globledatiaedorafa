// Paste your Firebase config here (see README.md). It is safe to publish: firestore.rules protects the data.
// While this is null the game runs in preview mode: no passwords, scores stay in this browser.
export const firebaseConfig = null;

// The email must match the account you create in Firebase and the list in firestore.rules.
export const players = {
  maria: { name: 'Maria', email: 'maria@players.example.com', photo: 'img/maria.jpg', lang: 'en' },
  rafael: { name: 'Rafael', email: 'rafael@players.example.com', photo: 'img/rafael.jpg', lang: 'fr' },
};
