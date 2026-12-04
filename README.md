# CyberShield — Cybersecurity Awareness & Digital Safety Platform

**Tagline:** *Think Before You Click. Stay Ahead of Threats.*

CyberShield is an interactive full-stack cybersecurity awareness platform built for students and everyday internet users to understand common online threats, inspect suspicious messages and URLs safely, practice threat decisions, and track measurable readiness in Cloud Firestore.

---

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Lucide React, Motion
- **Backend Services:** Firebase Authentication, Cloud Firestore, Firestore Security Rules
- **Deployment:** GitHub + Vercel (SPA routing via `vercel.json`) + Firebase

---

## Project Structure

```text
├── firebase-blueprint.json   # Data schema & Firestore path blueprint
├── firestore.rules           # Least-privilege Firestore security rules
├── security_spec.md          # Security invariants & adversarial test specification
├── vercel.json               # SPA fallback rewrite configuration for Vercel
├── .env.example              # Environment variable template (no real credentials)
└── src/
    ├── components/           # Shared UI components (Navbar, Footer, ScoreGauge, ProtectedRoute, ErrorBoundary)
    ├── context/              # AuthContext for Firebase session & admin state
    ├── data/                 # Educational modules, quiz questions, simulations, safety checklist
    ├── firebase/             # Firebase SDK initialization & structured error handler
    ├── hooks/                # useLearningProgress Firestore synchronization hook
    ├── layouts/              # MainLayout & DashboardLayout
    ├── pages/                # Public pages, Interactive Tools, Simulator, Quiz, Auth, Dashboard, Admin
    ├── services/             # authService & firestoreService CRUD wrappers
    ├── types/                # TypeScript domain models
    └── utils/                # Local-only heuristics (Phishing, Password, URL) & input validation
```

---

## Local Installation & Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment / Firebase config:**
   - Either keep the provisioned `firebase-applet-config.json` in the project root, or copy `.env.example` to `.env` and populate your `VITE_FIREBASE_*` keys for external environments.
   - Never commit `.env` or private service-account keys to Git.

3. **Run the development server (port 3000):**
   ```bash
   npm run dev
   ```

4. **Verify TypeScript and production bundle:**
   ```bash
   npm run lint
   npm run build
   ```

---

## Firebase Project, Auth & Firestore Setup

1. **Create a Firebase Project** in the [Firebase Console](https://console.firebase.google.com/).
2. **Enable Authentication Providers:**
   - Open **Authentication → Sign-in method**.
   - Enable **Google** (required for one-click sign-in).
   - Enable **Email/Password** if you want learners to register and reset passwords via email.
3. **Create Cloud Firestore Database:**
   - Open **Firestore Database → Create database**.
   - If using a named database (such as the AI Studio provisioned database ID), ensure `firestoreDatabaseId` matches in `firebase-applet-config.json` or `VITE_FIREBASE_DATABASE_ID`.
4. **Deploy Firestore Security Rules:**
   - Lint rules locally first:
     ```bash
     npx eslint firestore.rules
     ```
   - Deploy rules via Firebase CLI:
     ```bash
     firebase deploy --only firestore:rules
     ```

---

## Secure Administrator Provisioning

CyberShield **never** trusts client-supplied `role` values and provides **no public admin signup**.

To grant administrator access securely:
1. Have the administrator sign in once to obtain their Firebase Auth `uid`.
2. In the **Firebase Console → Firestore Database** (or via Firebase Admin SDK on a trusted server), create a document at:
   - Collection: `admins`
   - Document ID: `<ADMIN_USER_UID>`
   - Fields:
     ```json
     {
       "uid": "<ADMIN_USER_UID>",
       "email": "admin@example.com",
       "grantedAt": "<Server Timestamp>"
     }
     ```
3. Client SDK writes to `/admins/*` are unconditionally blocked by `firestore.rules`.

---

## GitHub & Vercel Deployment

1. **Push to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial CyberShield platform"
   git branch -M main
   git remote add origin https://github.com/<your-username>/cybershield.git
   git push -u origin main
   ```

2. **Deploy to Vercel:**
   - Import the GitHub repository in [Vercel](https://vercel.com/).
   - Framework Preset: **Vite** (`npm run build`, output directory `dist`).
   - Add your `VITE_FIREBASE_*` environment variables in **Vercel Project Settings → Environment Variables** if not bundling `firebase-applet-config.json`.
   - `vercel.json` is preconfigured to route all client paths (`/learn`, `/tools`, `/dashboard`, `/admin`, etc.) to `/index.html`.
   - Add your deployed Vercel domain (`your-app.vercel.app`) to **Firebase Console → Authentication → Settings → Authorized domains** so popup sign-in works in production.

---

## Security Notes & Limitations

- **Password Strength Educator:** Evaluates sample strings strictly inside local browser memory. Never enter real passwords; nothing is transmitted or logged.
- **URL Safety Educator:** Parses syntax locally via the browser `URL` API and never auto-fetches or visits submitted links.
- **Phishing Awareness Analyzer:** Uses educational heuristics; absence of flagged patterns never guarantees a message is safe.
- **Firestore Rules:** Enforces strict ownership checks, server timestamps (`request.time`), bounded arrays, and verified email requirements (`email_verified == true`). Review and harden `firestore.rules` before broad public distribution.
