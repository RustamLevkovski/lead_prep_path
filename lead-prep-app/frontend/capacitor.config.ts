// Capacitor native mobile configuration (Android & iOS)
// To build native mobile wrappers:
//   npm install -D @capacitor/cli @capacitor/core
//   npx cap add android   # or: npx cap add ios
//   npm run build && npx cap sync
const config = {
  appId: 'com.epam.leadscape',
  appName: 'LeadScape',
  webDir: 'dist/lead-prep-frontend/browser',
  server: {
    // Points native app to the live Render backend + SPA for always-up-to-date decks & Firestore sync
    url: 'https://lead-prep-path.onrender.com',
    cleartext: false,
  },
  ios: {
    contentInset: 'automatic',
  },
  android: {
    allowMixedContent: false,
  },
};

export default config;
