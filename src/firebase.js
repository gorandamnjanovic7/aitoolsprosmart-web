import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

// Tvoj originalni V8 config (uz opcionu podrsku za VITE_FIREBASE_* override)
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyDKR7dyv4tLlUgZn8axQ4ObNV8qxTpFEBY",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "ai-tools-pro-smart.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "ai-tools-pro-smart",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "ai-tools-pro-smart.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "687827358510",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:687827358510:web:8e046b604005fac5b9e0bf",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-86XYNNT6H8"
};

// Paljenje motora
const app = initializeApp(firebaseConfig);

// Povezivanje baze
export const db = getFirestore(app);

// Premium Google Login podešavanja
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();
provider.setCustomParameters({
  prompt: 'select_account'
});