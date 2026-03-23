import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyD8nmXTlUZDBjssUOVXcT656d9wc6SL4A4",
  authDomain: "projetoreact-6a2d7.firebaseapp.com",
  projectId: "projetoreact-6a2d7",
  storageBucket: "projetoreact-6a2d7.firebasestorage.app",
  messagingSenderId: "33714509853",
  appId: "1:33714509853:web:6fb6c010bef1968b684ef4"
};

// Evita o erro "Firebase App named '[DEFAULT]' already exists"
// que acontece com frequência no React Native devido ao "Fast Refresh"
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const database = getDatabase(app);
