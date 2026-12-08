// Dedicated Firebase Web App configuration for LeadScape (project: lead-path).
// In production (e.g. Render), uses same-origin authDomain proxied via /__/auth/*
// so iOS Safari & iOS PWA signInWithRedirect works without third-party cookie blocking.
const isLocalDev =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyC8_f0BLzYL-ccDwVbVe5cZ0tLBbfscBiU',
  authDomain:
    !isLocalDev && typeof window !== 'undefined'
      ? window.location.host
      : 'lead-path.firebaseapp.com',
  projectId: 'lead-path',
  storageBucket: 'lead-path.firebasestorage.app',
  messagingSenderId: '229788482440',
  appId: '1:229788482440:web:3edd38eb1ef4cf130a983d',
} as const;
