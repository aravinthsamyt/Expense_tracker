# PennyWise API

Base URL: `http://localhost:5000/api`. JSON requests. Authenticated routes require `Authorization: Bearer <JWT>`.

Data is stored locally in `server/data/pennywise.json` by default. The API has no database connection. Set `DATA_FILE` to choose another local file path.

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | API and local storage status |
| POST | `/auth/register` | Create account (`name,email,password`) |
| POST | `/auth/login` | Sign in (`email,password`) |
| GET | `/auth/me` | Current account |
| PATCH | `/profile` | Update name, currency or date format |
| GET/POST | `/transactions` | List/create; list accepts `type,category,from,to,search` |
| PATCH/DELETE | `/transactions/:id` | Update/delete owned transaction |
| GET/POST | `/categories`, `/budgets`, `/goals`, `/recurring`, `/notifications` | List/create owned records |
| PATCH/DELETE | `/{resource}/:id` | Update/delete owned record |
| GET | `/analytics` | Totals and expense category aggregates |
