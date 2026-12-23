// Firebase settings. Safe to publish: the passwords are not here, and firestore.rules protects the data.
// With `null` instead, the game runs in preview mode: no passwords, scores stay in this browser.
export const firebaseConfig = {
  apiKey: 'AIzaSyAOpXm4RRfJffi2ZQv1jhSMVDlhLw3wnPQ',
  authDomain: 'globledatiaedorafa.firebaseapp.com',
  projectId: 'globledatiaedorafa',
  storageBucket: 'globledatiaedorafa.firebasestorage.app',
  messagingSenderId: '401797852469',
  appId: '1:401797852469:web:4eced09e0f16a88f2b307c',
};

// The email must match the account you create in Firebase and the list in firestore.rules.
export const players = {
  maria: { name: 'Maria', email: 'maria@globledatiaedorafa.com', photo: 'img/maria.jpg' },
  rafa: { name: 'Rafael', email: 'rafa@globledatiaedorafa.com', photo: 'img/rafael.jpg' },
};
