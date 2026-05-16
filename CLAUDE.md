# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this project is

AI業務アシスタント — a Japanese SaaS for small/medium businesses that automates four tasks via Gemini 2.0 Flash: email drafting, meeting-minutes summarization, FAQ generation, and SNS post creation. It has a freemium model (free/standard/pro) enforced per calendar month.

## Commands

### Backend (Python / FastAPI)

```bash
cd backend
cp .env.example .env   # fill in real keys first
pip install -r requirements.txt
uvicorn main:app --reload   # http://localhost:8000
```

### Frontend (React / Vite)

```bash
cd frontend
npm install
npm run dev     # http://localhost:5173
npm run lint    # ESLint
npm run build   # production build
```

### Database

Run `backend/supabase_schema.sql` in the Supabase SQL Editor to create all tables, RLS policies, and triggers.

## Architecture

### Backend

`main.py` is the entry point. It mounts four routers under `/api`:

| Prefix | Router | Purpose |
|--------|--------|---------|
| `/api/auth` | `routers/auth.py` | `GET /me` (profile + usage), `PATCH /profile` |
| `/api/generate` | `routers/generate.py` | POST endpoints for each of the four AI tools |
| `/api/history` | `routers/history.py` | Paginated generation history |
| `/api/stripe` | `routers/stripe_webhook.py` | Webhook + checkout session creation |

**Shared singletons** — `app/__init__.py` creates `supabase` (service-role client) and `gemini` (Gemini 2.0 Flash) at import time. Every module imports from here.

**Auth / rate-limiting** — `app/dependencies.py` exports two FastAPI `Depends` callables:
- `get_current_user`: validates the Bearer JWT by calling `supabase.auth.get_user(token)` (remote call, not local verify), then fetches/creates the user's row in `profiles`.
- `check_usage_limit`: wraps `get_current_user` and rejects with HTTP 429 when `usage.total_count >= PLAN_LIMITS[plan]` for the current `year_month`.

**AI generation** — `app/services/ai_service.py` holds all four prompt templates. Each function takes user input and an `industry` key, looks up a human-readable label from `INDUSTRY_CONTEXT`, builds a Japanese prompt, calls `gemini.generate_content(prompt)`, and returns the text. SNS generation loops over platforms and returns a dict.

**Usage accounting** — `app/services/usage_service.py` does a read-then-upsert (not an atomic increment) to `usage` and appends a row to `generations` after every successful generation.

### Database schema (Supabase / PostgreSQL)

- **`profiles`** — one row per user; stores `plan` (`free`/`standard`/`pro`), `industry`, and Stripe IDs. Auto-created by a trigger on `auth.users` insert.
- **`usage`** — monthly counters keyed by `(user_id, year_month)`. Columns: `email_count`, `minutes_count`, `faq_count`, `sns_count`, `total_count`.
- **`generations`** — append-only log of every AI generation: `tool_type`, `input_text`, `output_text`, `tone`, `industry`.
- All three tables have RLS enabled; policies restrict rows to `auth.uid()`.

### Frontend

`src/lib/supabase.js` initialises the Supabase client and an axios instance. An axios request interceptor attaches the current Supabase session JWT as `Authorization: Bearer <token>` on every API call.

`src/hooks/useAuth.js` wraps `supabase.auth.getSession()` and `onAuthStateChange` into a simple `{ user, loading, signOut }` hook.

`src/App.jsx` is the root component and acts as the router — it keeps a `page` string in state and uses a `switch` to render the active page. There is no routing library. The four tool pages are:
- **Email** — `src/pages/EmailPage.jsx` (dedicated component, most feature-rich)
- **Minutes / FAQ / SNS** — rendered by the generic `SimplePage` component defined inline in `App.jsx`
- **History** — placeholder; not yet implemented
- **Dashboard** — inline `Dashboard` component showing monthly usage stats

On mount, `App.jsx` calls `warmupBackend()` which hits `GET /warmup` to prevent Render cold-start latency.

### Stripe integration

`routers/stripe_webhook.py` contains a hard-coded `PRICE_TO_PLAN` dict mapping Stripe price IDs to plan names. **Update this dict with real price IDs from the Stripe dashboard before going to production.** Subscription lifecycle events (`created`, `updated`, `deleted`) update `profiles.plan` and `profiles.stripe_subscription_id`.

### Environment variables

Backend (`.env`):

| Variable | Purpose |
|----------|---------|
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_KEY` | Service-role key (bypasses RLS) |
| `GEMINI_API_KEY` | Google AI Studio key |
| `STRIPE_SECRET_KEY` | Stripe secret key |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |
| `FRONTEND_URL` | Used in Stripe checkout redirect URLs |

Frontend (`.env`):

| Variable | Purpose |
|----------|---------|
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon/public key |
| `VITE_API_URL` | Backend URL (defaults to `http://localhost:8000`) |
