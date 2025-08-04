import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCeihp8BV8M2mnFEl2ZXOo7v3aYFcuP-YE",
  authDomain: "trabalho2-335e2.firebaseapp.com",
  projectId: "trabalho2-335e2",
  storageBucket: "trabalho2-335e2.firebasestorage.app",
  messagingSenderId: "309204408884",
  appId: "1:309204408884:web:5fbb5460ccae824e2e4861"
};


const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const providerGoogle = new GoogleAuthProvider();

// Configuração adicional para garantir o funcionamento
providerGoogle.setCustomParameters({
  prompt: 'select_account'
});

export { db, auth, providerGoogle };
export default app;