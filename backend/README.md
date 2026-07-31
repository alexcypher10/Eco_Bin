# EcoBin API

Backend for the EcoBin Smart Waste Collection Scheduling System — Node.js + Express,
SQLite for storage, JWT authentication with bcrypt-hashed passwords.

## Requirements

- **Node.js 22.5 or newer** (the database layer uses Node's built-in `node:sqlite`,
  so there's nothing extra to install for the database — no native build tools needed).
  Check your version with `node --version`. If you're on an older Node, upgrade first;
  see the note at the bottom for an alternative if you can't.

## Setup

```bash
cd ecobin-backend
npm install
cp .env.example .env
# open .env and set JWT_SECRET to a long random string
npm start
```

The server starts on `https://eco-bin-yfmb.onrender.com/api` by default and creates
`data/ecobin.db` automatically on first run, seeded with demo data.

**Demo login** (created by the seed):
- Email: `admin@ecobin.io`
- Password: `EcoBin123!`

## Connecting the frontend

The frontend's `js/data.js` already points at `https://eco-bin-yfmb.onrender.com/api`.
If you run the backend on a different host/port, either edit
`ECOBIN_API_BASE` at the top of `js/data.js`, or set it before that script
loads:

```html
<script>window.ECOBIN_API_BASE = "https://your-api.example.com/api";</script>
<script src="js/data.js"></script>
```

Also update `CORS_ORIGIN` in `.env` to match wherever you're serving the
frontend from (e.g. `http://localhost:5500` if you're using VS Code's Live
Server, or your production domain).

## Project structure

```
ecobin-backend/
  server.js                 Express app entry point
  src/
    db.js                   SQLite connection, schema, seed data
    middleware/auth.js      JWT verification middleware
    routes/
      auth.routes.js        register, login, /me
      dashboard.routes.js   stats, performance chart, live activity
      bins.routes.js        list/filter, detail, events, create, update
      collections.routes.js truck routes and stops
      analytics.routes.js   metrics + weekly trend
      reports.routes.js     report list
      users.routes.js       team list + invite
      settings.routes.js    bin thresholds and config
```

## API reference

All routes except `/api/health`, `/api/auth/register`, and `/api/auth/login`
require a header: `Authorization: Bearer <token>`.

| Method | Path | Description |
|---|---|---|
| GET | `/api/health` | Liveness check |
| POST | `/api/auth/register` | Create an account — `{ name, email, password }` |
| POST | `/api/auth/login` | Sign in — `{ email, password }` → `{ token, user }` |
| GET | `/api/auth/me` | Current user |
| GET | `/api/dashboard/stats` | Bin counts and deltas |
| GET | `/api/dashboard/performance` | 7-day collection performance |
| GET | `/api/dashboard/activity` | Recent activity feed |
| GET | `/api/bins?search=&zone=&status=` | List bins with optional filters |
| GET | `/api/bins/:id` | Bin detail |
| GET | `/api/bins/:id/events` | Bin activity timeline |
| POST | `/api/bins` | Register a new bin |
| PATCH | `/api/bins/:id` | Update fill/status/battery, or `{ markCollected: true }` |
| GET | `/api/routes` | List collection routes with stops |
| POST | `/api/routes` | Create a route — `{ id, truckId, driver, zone, stops: [] }` |
| PATCH | `/api/routes/:id` | Update route status/eta |
| GET | `/api/analytics` | Metrics + weekly fill/collection trend |
| GET | `/api/reports` | List available reports |
| POST | `/api/reports` | Register a new report |
| GET | `/api/users` | Team list |
| POST | `/api/users/invite` | Invite a team member — returns a temp password |
| GET | `/api/settings` | Bin thresholds and config |
| PUT | `/api/settings` | Update one or more settings |

## If you can't upgrade to Node 22.5+

Swap `node:sqlite` in `src/db.js` for the `better-sqlite3` npm package — the
API (`.prepare().get()/.all()/.run()`) is nearly identical, so it's mostly a
find-and-replace of the import line. Run `npm install better-sqlite3` and
change:

```js
const { DatabaseSync } = require("node:sqlite");
const db = new DatabaseSync(resolvedPath);
```

to:

```js
const Database = require("better-sqlite3");
const db = new Database(resolvedPath);
```

## A note on testing

This backend was built and syntax-checked in an offline sandbox without
package-registry access, so `npm install` and a live run couldn't be verified
end-to-end here. The code follows standard, well-worn patterns for
Express + JWT + bcrypt + SQLite — but please run `npm install && npm start`
and try the demo login as your first step, and let me know if anything
doesn't come up cleanly so it can be fixed.
