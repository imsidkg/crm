# RelayCRM (Application Overview)

RelayCRM is an AI-assisted CRM that turns inbound email conversations into structured sales leads.
It continuously ingests messages from an IMAP inbox, runs an LLM-driven workflow to classify and qualify the lead, computes pricing/policy decisions when possible, and (optionally) prepares an outbound reply.
The web UI then lets you browse leads and inspect the conversation timeline, agent decisions, and generated quote.

## What the application does

1. **Email ingestion (IMAP worker)**
   - Polls the `INBOX` on a fixed interval and fetches recently seen emails.
   - Parses raw RFC822 content into a structured `ParsedMail` object.
   - Hands each message to the orchestration pipeline.

2. **Threading + lead creation**
   - Uses `Message-ID`, `In-Reply-To`, and `References` to link messages to an existing lead conversation thread.
   - If no thread match is found, creates a new `lead` record and associates the message with it.

3. **AI analysis + qualification workflow**
   - **Analysis agent**: classifies the email (e.g. sales vs support) and extracts a structured `LeadIntent`.
   - **Gap analysis agent**: decides whether the system can compute a quote now, should ask questions, or should route/decline.
   - **Deterministic engines** (when quoting is allowed):
     - policy decision (fit status + recommended action)
     - scoring / priority bucket
     - pricing computation from seeded pricing rules
   - **Reply agent**: produces a structured `ReplyPlan` (send/do not send, subject, body text, tone) with JSON schema validation.

4. **Persistence and observability**
   - Writes inbound email content, lead state transitions, qualification data, quotes, and event history into Postgres.
   - Stores snapshots of each AI agent run (`agent_runs`) for auditing and debugging.

5. **Web dashboard**
   - Provides a “pipeline snapshot” table with filters and pagination.
   - Provides a lead detail page showing:
     - lead meta (status, priority, agent status)
     - qualification summary
     - latest quote (if generated)
     - conversation timeline (emails inbound/outbound + key events)

## Main user experience (UI)

- `GET /leads`
  - Pipeline snapshot table of leads.
  - Supports query filters via `status`, `priority`, `agent_status`, and pagination via `page`.

- `GET /leads/:id`
  - Lead detail view with:
    - qualification and latest quote
    - ordered list of emails for that lead
    - ordered event timeline (state transitions, pricing/policy decisions, errors)

## Backend workflow (high level)

### 1) Ingestion: IMAP polling loop
- Runs forever and performs a poll cycle every `60_000ms`.
- Determines a “since” boundary using:
  - last time the worker checked (`state.ts`)
  - a fixed initial lookback window (`INITIAL_LOOKBACK_HOURS = 0.5`)
- For each IMAP message:
  - fetches the full raw body (`RFC822`)
  - injects a stable `Message-ID` derived from the IMAP UID to make the pipeline idempotent
  - parses the message with `mailparser`
  - calls `handleInboundEmail(mail)`

### 2) Orchestration: `handleInboundEmail`
The orchestration pipeline performs these steps:

1. **Idempotency guard**
   - Checks whether an inbound record already exists for the computed/stable `messageId`.
   - If it exists, returns without reprocessing.

2. **Threading**
   - Tries to find the parent lead using:
     - `inReplyTo`
     - `references` (iterated)
     - fallback: same `fromEmail` and similar subject (`re:`/`fwd:` trimmed)
   - If no parent is found, inserts a new `lead`.

3. **Conversation context building**
   - Loads the most recent emails and events for the lead.
   - Produces a text summary used as part of LLM prompting.

4. **AI agents + engines**
   - Runs `runAnalysisAgent` (classification + extracted `LeadIntent`).
   - Merges extracted intent into the reconstructed existing intent.
   - Runs `runQuestionAgent` (gap analysis; ask questions vs compute quote vs decline).
   - If the classification is sales and the gap action indicates quote computation:
     - computes policy + scoring + pricing deterministically
   - Runs `runReplyAgent` to generate a structured reply plan.

5. **Persistence (single DB transaction)**
   - Inserts the inbound email record.
   - Writes events for:
     - `email_received`
     - state transitions (when lead status changes)
     - `price_computed`
     - `policy_decision`
     - and agent errors (when applicable)
   - Upserts qualification data (`lead_qualifications`).
   - Inserts `quotes` when pricing is available.
   - Inserts `agent_runs` snapshots (analysis/question/reply).
   - If `replyPlan.sendEmail` is true and `EMAIL_FROM` is set:
     - inserts an **outbound** email record with status `pending_send`
     - (this repo snapshot queues the outbound email record; an actual SMTP/outbound sender worker is not shown here)

### 3) Error handling
- Fail-safes create a lead (if needed), record an `agent_error`/`engine_error` event with the failed stage, and mark the lead `agentStatus = agent_failed`.

## Data model (Postgres)

RelayCRM uses Drizzle ORM with the following primary tables:

- `leads`
  - lead status, priority bucket, opportunity type, contact info, agent status
- `lead_qualifications`
  - extracted intent fields (product type, quantity, deadline, location, budget tier, use case, artwork status, and `infoCompleteness`)
- `emails`
  - inbound/outbound email bodies and threading metadata (`messageId`, `inReplyTo`, `references`)
- `quotes`
  - pricing ranges and computed pricing components, plus fit status
- `events`
  - event timeline for debugging and auditability
- `agent_runs`
  - per-agent input/output snapshots + duration + error field
- `pricing_rules`
  - seeded rules used by the deterministic pricing engine

## Backend API

All endpoints are mounted under `/api`:

- `GET /api/leads`
  - Query parameters: `status`, `priority`, `agent_status`, `page`, `limit`
  - Returns: `{ data: leads[], pagination: {...} }`

- `GET /api/leads/:id`
  - Returns: `{ lead, qualification, latestQuote, emails, events, agentRuns }`

- `GET /health`
  - Returns: `{ ok: true }`

Authentication/authorization is not implemented in the code shown for these routes.

## Environment variables

- `OPENAI_API_KEY` (required)
- Database:
  - `NEON_DATABASE_URL` or `DATABASE_URL` (required)
- IMAP ingestion:
  - `IMAP_HOST` (required), `IMAP_PORT` (required)
  - `IMAP_USER` (required), `IMAP_PASS` (required)
  - `IMAP_ALLOW_SELF_SIGNED` (optional; defaults to `false`)
- Backend:
  - `PORT` (optional; defaults to `3001`)
- Web UI:
  - `NEXT_PUBLIC_BACKEND_URL` (required in the frontend to call the API)
- Outbound email queueing:
  - `EMAIL_FROM` (optional; required only if you want the system to queue outbound replies)

