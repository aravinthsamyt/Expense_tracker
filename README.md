# PennyWise — Personal Expense Tracker

A React dashboard and Express API for tracking personal finances. The API currently stores data in a local JSON file at `server/data/pennywise.json`. MongoDB connection code is included in `server/config/database.js` for the project owner, but API startup does not import or call it. No MongoDB URI or credentials are included, so cloning this repository cannot connect to your friend's database. Keep the local data file private; it contains account records and password hashes.

## Run locally

Requirements: Node.js 18+.

1. Copy `server/.env.example` to `server/.env` and set a long random `JWT_SECRET`. No database setup is needed for the default local file store. `DATA_FILE` is optional; by default data is saved under `server/data/`.
2. In `server/`, run `npm install` and `npm run dev`.
3. In another terminal, in `client/`, run `npm install` and `npm run dev`.
4. Open `http://localhost:5173` and create an account. The local API runs on `http://localhost:5000`.

To explore the interface without starting the API, choose **Explore with demo data** on the sign-in screen. If you submit the sign-in form while the API is offline, the app also opens demo mode automatically. Demo transactions, budgets, goals, and edits stay in that browser's local storage and do not call the API or MongoDB.

To add sample records to the local JSON file, run `npm run seed` from `server/`. Demo credentials: `demo@pennywise.app` / `Pennywise123!`.

## Project layout

- `client/` — Vite React app, authentication, charts, transaction CRUD, CSV export.
- `server/` — Express API, bcrypt password hashing, JWT authentication, local JSON storage.
- `server/API.md` — API endpoint reference.

All data endpoints filter records to the authenticated user. The local JSON file is created when the API first starts and is ignored by Git and excluded from the source ZIP. The MongoDB helper requires the owner to provide their own `MONGODB_URI` and explicitly enable it in server startup; do not use another person's connection string. Password reset delivery, automatic recurring posting, bank connections, and automated reminders need external integrations and are not simulated.

## Build

From `client/`, run `npm run build`. Start the API from `server/` with `npm start`.
