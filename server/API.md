# PennyWise API

Base URL: `http://localhost:5000/api`. JSON requests. Authenticated routes require `Authorization: Bearer <JWT>`.

All accounts and financial records are stored in MongoDB through Mongoose. The API does not use a JSON file for persistence. Configure `MONGODB_URI` and `JWT_SECRET` in `server/.env`; MongoDB must connect successfully before the server starts.

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | API and MongoDB connection status |
| POST | `/auth/register` | Create account (`name,email,password`) |
| POST | `/auth/login` | Sign in (`email,password`) |
| GET | `/auth/me` | Current account |
| PATCH | `/profile` | Update name, currency or date format |
| GET/POST | `/transactions` | List/create; list accepts `type,category,from,to,search` |
| PATCH/DELETE | `/transactions/:id` | Update/delete an owned transaction |
| GET/POST | `/categories`, `/budgets`, `/goals`, `/recurring`, `/notifications` | List/create owned records |
| PATCH/DELETE | `/{resource}/:id` | Update/delete an owned record; IDs must be MongoDB ObjectIds |
| GET | `/analytics` | Totals and expense category aggregates |

Resource list and create responses use `{ "data": [...] }` and `{ "data": {...} }`; update responses use `{ "data": {...} }`. The `/auth/*` and `/profile` responses retain the existing `{ "user": {...} }` shape. Passwords are never returned.

All routes other than registration, login, and health require `Authorization: Bearer <JWT>`. Record queries and mutations are scoped to the authenticated user.

Resource creation returns `503` when MongoDB is disconnected. Check `GET /health` and restore the database connection before retrying.
