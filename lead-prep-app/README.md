# LeadScape — EPAM Lead (L4) Adaptive Flashcards

Brainscape-inspired full-stack web application (**NestJS 11** + **Angular 19** + **Firebase Google Auth**) built from the `lead-prep-path/` study guides (`10` decks, `92` Lead-level flashcards, `91` glossary terms) with **strict server-side email whitelist enforcement**.

## Architecture
- **Data Generator (`scripts/generate-decks.mjs`)**: Follows the Aurora `generate-ebook-data.mjs` pattern — parses all 10 markdown guides in `../lead-prep-path/` into `backend/src/data/decks.generated.json`.
- **NestJS Backend (`backend/`)**:
  - Verifies Firebase Google Sign-In ID tokens cryptographically (via `firebase-admin` when a service account is provided, or automatically via Google's official RS256 public X.509 certificates for `FIREBASE_PROJECT_ID`).
  - Enforces a strict email whitelist (`WhitelistGuard`) returning `403 Forbidden` (`NOT_WHITELISTED`) for any Google account not in `ALLOWED_EMAILS` / `backend/data/whitelist.json`.
  - Serves adaptive Brainscape-style Confidence-Based Repetition (`1–5` scale) decks, mastery percentages, and per-user progress persistence.
- **Angular Frontend (`frontend/`)**:
  - Standalone components + Signals + Tailwind CSS, inspired by Brainscape's clean academic layout and `1–5` confidence spectrum.
  - Firebase Web SDK (`firebase.config.ts`) configured with your Aurora Firebase project (`aurora-arena-poc`).
  - Keyboard-driven study arena (`Space` to reveal, `1–5` to rate), multi-color segmented mastery bars, searchable Glossary, and Admin Whitelist Manager.

## Quick Start

### 1. Regenerate Flashcards (whenever `lead-prep-path/*.md` changes)
```powershell
node scripts/generate-decks.mjs
```

### 2. Configure Whitelist (`backend/.env`)
```env
PORT=3000
FRONTEND_ORIGIN=http://localhost:4200,http://127.0.0.1:4200
FIREBASE_PROJECT_ID=aurora-arena-poc
ALLOWED_EMAILS=rustam.levkovsky@gmail.com
ADMIN_EMAILS=rustam.levkovsky@gmail.com
```

### 3. Run Backend & Frontend
Terminal 1 (NestJS API on `http://localhost:3000`):
```powershell
cd backend
npm run start:dev
```

Terminal 2 (Angular UI on `http://localhost:4200`):
```powershell
cd frontend
npm start
```
