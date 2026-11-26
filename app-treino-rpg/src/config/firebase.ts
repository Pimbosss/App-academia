const firebaseConfig = {
  apiKey: "AIzaSyDxXznEZ6xFAlK-yUjPRGZER2DI5tdfidc",
  authDomain: "app-academia-rpg.firebaseapp.com",
  projectId: "app-academia-rpg",
  storageBucket: "app-academia-rpg.firebasestorage.app",
  messagingSenderId: "1073609413682",
  appId: "1:1073609413682:web:b28587d9f5ff72db30982b",
  measurementId: "G-MC1YWF6HSZ"
};

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth'; // 1. Adicione esta linha


const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const db = getFirestore(app);
export const auth = getAuth(app); // 2. Adicione esta linha para exportar o auth
