import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
// @ts-ignore
import { getAuth, initializeAuth, getReactNativePersistence, Auth } from 'firebase/auth';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyDxXznEZ6xFAlK-yUjPRGZER2DI5tdfidc",
  authDomain: "://firebaseapp.com",
  projectId: "app-academia-rpg",
  storageBucket: "app-academia-rpg.firebasestorage.app",
  messagingSenderId: "1073609413682",
  appId: "1:1073609413682:web:b28587d9f5ff72db30982b",
  measurementId: "G-MC1YWF6HSZ"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const db = getFirestore(app);

let auth: Auth;
try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(ReactNativeAsyncStorage),
  });
} catch {
  auth = getAuth(app);
}

export { auth };