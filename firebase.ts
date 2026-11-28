import { initializeApp } from 'firebase/app';
import { getAuth, initializeAuth } from 'firebase/auth';
// Firebase's shared TypeScript declarations omit this React Native-only export,
// although the React Native runtime entry point provides it.
// @ts-expect-error React Native runtime export is missing from shared typings.
import { getReactNativePersistence } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getFirestore } from 'firebase/firestore';

// This is the same public Firebase Web app configuration already used by
// the association's live website. Never put a service-account key here.
const firebaseConfig = {
  apiKey: 'AIzaSyA9fZXtk4HlaqydQtw_-RJYp-pPTzQ5t0I',
  authDomain: 'punchakkari-walkers.firebaseapp.com',
  projectId: 'punchakkari-walkers',
  storageBucket: 'punchakkari-walkers.firebasestorage.app',
  messagingSenderId: '759661048656',
  appId: '1:759661048656:web:a0c6435f029105d1307255',
  measurementId: 'G-EL83GDJ7JJ',
};

const app = initializeApp(firebaseConfig);

// Persist sign-in securely using the React Native AsyncStorage adapter.
export const auth = (() => {
  try {
    return initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch {
    // Supports fast refresh when the Firebase app is already initialized.
    return getAuth(app);
  }
})();

export const db = getFirestore(app);
