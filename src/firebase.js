import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import {
  getAuth,
  GoogleAuthProvider,
  setPersistence,
  browserLocalPersistence
} from "firebase/auth";

const envTrim = (val, fallback) => {
  if (typeof val === "string" && val.trim()) return val.trim();
  return fallback;
};

// Tvoj originalni V8 config (uz opcionu podrsku za VITE_FIREBASE_* override)
const firebaseConfig = {
  apiKey: envTrim(import.meta.env.VITE_FIREBASE_API_KEY, "AIzaSyDKR7dyv4tLlUgZn8axQ4ObNV8qxTpFEBY"),
  authDomain: envTrim(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN, "ai-tools-pro-smart.firebaseapp.com"),
  projectId: envTrim(import.meta.env.VITE_FIREBASE_PROJECT_ID, "ai-tools-pro-smart"),
  storageBucket: envTrim(import.meta.env.VITE_FIREBASE_STORAGE_BUCKET, "ai-tools-pro-smart.firebasestorage.app"),
  messagingSenderId: envTrim(import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID, "687827358510"),
  appId: envTrim(import.meta.env.VITE_FIREBASE_APP_ID, "1:687827358510:web:8e046b604005fac5b9e0bf"),
  measurementId: envTrim(import.meta.env.VITE_FIREBASE_MEASUREMENT_ID, "G-86XYNNT6H8")
};

// Paljenje motora
const app = initializeApp(firebaseConfig);

// Povezivanje baze
export const db = getFirestore(app);

// Premium Google Login podešavanja
export const auth = getAuth(app);
if (typeof window !== "undefined") {
  setPersistence(auth, browserLocalPersistence).catch(() => {
    // Fallback cleanly to default persistence in restricted privacy modes
  });
}

export const provider = new GoogleAuthProvider();
provider.setCustomParameters({
  prompt: 'select_account'
});
