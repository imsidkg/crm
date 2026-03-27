# RelayCRM — End-to-end testing

This guide walks through running the stack locally and validating the full path: **email → IMAP worker → AI + DB → REST API → web UI**.

For architecture detail, see [APPLICATION.md](./APPLICATION.md).

---

## Prerequisites

- **Node.js** ≥ 18
- **pnpm** (repo uses `pnpm@9`; see root `package.json`)
- **Neon (or Postgres)** connection string
- **OpenAI API key** (agents call the API)
- **IMAP mailbox** you can send test mail to (e.g. Gmail with an app password)

---

## 1. Install dependencies

From the repository root:

```bash
pnpm install
```

---

## 2. Environment variables

### Backend — `apps/backend/.env`

Copy from `apps/backend/.env.example` and set:

| Variable | Required | Notes |
|----------|----------|--------|
| `DATABASE_URL` or `NEON_DATABASE_URL` | Yes | Same DB as `@repo/db` migrations |
| `OPENAI_API_KEY` | Yes | Powers analysis / gap / reply agents |
| `IMAP_HOST` | Yes | e.g. Gmail: `imap.gmail.com` |
| `IMAP_PORT` | Yes | Usually `993` |
| `IMAP_USER` | Yes | Full email address |
| `IMAP_PASS` | Yes | App password recommended (Gmail) |
| `IMAP_ALLOW_SELF_SIGNED` | No | Use `false` for Gmail; `true` only for self-signed TLS |
| `IMAP_UNSEEN_MAX_AGE_HOURS` | No | UNSEEN plus **SINCE** this many hours back (default **48**) — skips very old unread backlog |
| `IMAP_UNSEEN_MAX_PER_POLL` | No | Process at most this many unread per poll, **newest first** (default **25**) |
| `PORT` | No | Defaults to `3001` |

The IMAP worker searches **INBOX** for **UNSEEN** messages in the **SINCE** window, sorts by server internal date (newest first), processes up to the per-poll cap, then marks each successful ingest `\\Seen`.

### DB package — `packages/db/.env`

Set `DATABASE_URL` (same database as the backend) so Drizzle CLI can migrate.

### Web — `apps/web/.env.local`

| Variable | Required |
|----------|----------|
| `NEXT_PUBLIC_BACKEND_URL` | Yes — e.g. `http://localhost:3001` |

---

## 3. Database: build, migrate, seed

From the repository root:

```bash
pnpm --filter @repo/db build
pnpm --filter @repo/db db:migrate
pnpm --filter @repo/db db:seed
```

`db:seed` loads `pricing_rules` used by the deterministic pricing engine.

If the backend fails to resolve `@repo/db` at runtime, ensure the DB package is built:

```bash
pnpm --filter @repo/db build
```

---

## 4. Run the application (three processes)

End-to-end ingestion requires the **IMAP worker** in addition to the API and the web app.

### Terminal A — Backend API

```bash
cd /path/to/relayCRM
pnpm --filter server dev
```

- Default URL: `http://localhost:3001`
- Health: `GET http://localhost:3001/health` → `{ "ok": true }`

### Terminal B — IMAP ingestion worker

```bash
cd /path/to/relayCRM
pnpm --filter server exec tsx src/imapWorker.ts
```

- Polls about every **60 seconds**
- Logs should show connection to IMAP, `INBOX` open, search, and per-message processing

### Terminal C — Web (Next.js)

```bash
cd /path/to/relayCRM
pnpm --filter web dev
```

- URL: `http://localhost:3000`
- Leads UI: `http://localhost:3000/leads`
- Landing: `http://localhost:3000/`

---

## 5. Quick API checks (no email)

With the backend running:

```bash
curl -s http://localhost:3001/health
curl -s "http://localhost:3001/api/leads?page=1&limit=5"
```

Expect health `200` and leads JSON with `data` and `pagination`. If you see `500` on `/api/leads`, confirm migrations ran against the same `DATABASE_URL` the server uses.

---

## 6. Full pipeline test (email → UI)

1. Ensure **Terminal A** (API) and **Terminal B** (IMAP worker) are running with valid IMAP + OpenAI env vars.
2. Send a **new email** to the configured `IMAP_USER` inbox from another account (real message in `INBOX`).
3. Wait at least one worker cycle (~60s) plus processing time.
4. Open `http://localhost:3000/leads` — a new lead row should appear (or refresh after a minute).
5. Click a lead → `http://localhost:3000/leads/<id>` — confirm timeline, qualification, events, and quote when generated.

**Gmail tips:** enable IMAP, use 2FA + **App Password**. Keep `IMAP_ALLOW_SELF_SIGNED=false` when connecting straight to Gmail. If you see **`DEPTH_ZERO_SELF_SIGNED_CERT`** (proxy, antivirus TLS inspection, or unusual network path), set `IMAP_ALLOW_SELF_SIGNED=true` in `apps/backend/.env` for local dev only, then restart the worker.

---

## 7. Success criteria (checklist)

- [ ] `GET /health` returns `{ "ok": true }`
- [ ] `GET /api/leads` returns `200` with JSON (may be empty before mail)
- [ ] `http://localhost:3000/leads` loads without “Missing `NEXT_PUBLIC_BACKEND_URL`”
- [ ] IMAP worker logs show connect + message processing (no auth TLS errors)
- [ ] After inbound mail, lead appears in UI and detail page loads

---

## 8. Troubleshooting

| Issue | What to check |
|--------|----------------|
| `tsx` / `next` not found | Run `pnpm install` from repo root |
| `/api/leads` 500 | Run `db:migrate`; same `DATABASE_URL` in backend and `packages/db` |
| Worker IMAP errors | Host/port, app password, firewall; `DEPTH_ZERO_SELF_SIGNED_CERT` → set `IMAP_ALLOW_SELF_SIGNED=true` (dev only) or fix TLS/proxy; on Node 22+ you can try `NODE_OPTIONS=--use-system-ca` |
| No lead after email | Worker running? Mail in `INBOX`? `OPENAI_API_KEY` set? Check worker/API logs |
| Web cannot reach API | `NEXT_PUBLIC_BACKEND_URL` must match backend URL (include port) |

---

## 9. Known limitations (this repo)

- **Outbound SMTP:** Set `EMAIL_FROM` (must match the mailbox user, e.g. same as `IMAP_USER`) and either `SMTP_*` or reuse **`IMAP_USER` / `IMAP_PASS`**. The **IMAP worker** loads `apps/backend/.env` via `loadEnv.ts`. If mail stays **`pending_send`**, fix env and run `pnpm --filter server run resend-pending-outbound` to retry. Try `SMTP_PORT=587` if `465` is blocked.
- **Auth:** API routes are not behind authentication in the documented setup; do not expose raw to the public internet without adding auth and network controls.

---

## 10. Optional: Turborepo dev (all apps)

From repo root:

```bash
pnpm dev
```

Verify which packages define a `dev` script; you may still need to run the **IMAP worker** in a separate terminal (`pnpm --filter server exec tsx src/imapWorker.ts`) because it is not the same process as the HTTP server.
