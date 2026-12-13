# PennyWise — Personal Expense Tracker

PennyWise is a React dashboard and Express API for tracking personal finances. The backend stores account and financial records exclusively in MongoDB through Mongoose. It does not create or use a local JSON data store.

## Run locally

Requirements: Node.js 18+ and a MongoDB Atlas cluster.

1. In MongoDB Atlas, create a database user, add your development machine's IP address to Network Access, and create a database. Keep the database username and password private.
2. Copy `server/.env.example` to `server/.env`. Set `MONGODB_URI` to your own Atlas connection string and replace its database username, password, cluster host, and database name. URL-encode special characters in the username or password. Set `JWT_SECRET` to a long, random private value. Keep `server/.env` out of source control.
3. In `server/`, run `npm install` and `npm run dev`. The API connects to MongoDB before it starts listening; startup stops if the connection fails.
4. In another terminal, in `client/`, run `npm install` and `npm run dev`.
5. Open `http://localhost:5173`. The API runs at `http://localhost:5000`.

To create optional sample data in your own database, set `SEED_NAME`, `SEED_EMAIL`, and `SEED_PASSWORD` in `server/.env`, then run `npm run seed` from `server/`. The command inserts sample transactions only when the configured account has none.

To explore the interface without starting the API, choose **Explore with demo data** on the sign-in screen. Demo transactions, budgets, goals, and edits stay in that browser's local storage and do not call the API or MongoDB.

## Project layout

- `client/` — Vite React app, authentication, charts, transaction CRUD, and CSV export.
- `server/config/` — MongoDB connection configuration.
- `server/models/` — Mongoose models for users, transactions, categories, budgets, goals, recurring records, and notifications.
- `server/controllers/` — Authentication, profile, resource, and analytics handlers.
- `server/routes/` — Express API routes.
- `server/middleware/` — Authentication, async route handling, and error responses.
- `server/services/` — Shared response serialization and resource helpers.
- `server/server.js` — Connects MongoDB before starting Express.
- `server/API.md` — API endpoint reference.

All private API routes require a JWT and query records using the authenticated user's MongoDB ObjectId. Password hashes are excluded from normal user queries and API responses. The health endpoint reports the live MongoDB connection state.

## Build and tests

From `client/`, run `npm run build`. From `server/`, run `npm test` for model validation checks, or `npm start` to start the API.
