# Stater — Giving app (runnable MVP)

A faith-based giving app: members fund a wallet and give tithes, offerings, and
project donations; churches receive funds, run projects, and withdraw. One
Next.js codebase, role-gated into a **Member** app and a **Church** app.

> *"...you will find a stater."* — Matthew 17:27

Built with **Next.js 14 (App Router) · TypeScript · Tailwind · Prisma · PostgreSQL**.
Payments are **mocked** but write real **double-entry ledger** entries, sitting behind
a `PaymentProvider` interface so Paystack/Flutterwave can drop in later.

---

## Quick start (local)

You need **Node 18+** and a **PostgreSQL** database. The fastest way to get a DB is Docker (included).

```bash
# 1. Install dependencies
npm install

# 2. Start a local Postgres (Docker) — or use your own / a free Neon DB
docker compose up -d

# 3. Configure environment
cp .env.example .env
#   The default DATABASE_URL already matches docker-compose.
#   Set a SESSION_SECRET:  openssl rand -base64 32   (paste into .env)

# 4. Create the schema and load demo data
npm run db:push
npm run db:seed

# 5. Run it
npm run dev
```

Open **http://localhost:3000**.

### Demo logins (password: `password123`)

| Role   | Email              | What you'll see                                   |
|--------|--------------------|---------------------------------------------------|
| Member | `member@stater.app`| Wallet, give tithe/offering/project, history      |
| Church | `grace@stater.app` | Funds received, projects, pay-points, payouts     |

You can also create fresh accounts from the sign-up screen (choose Member or Church).

---

## What works

**Member**
- Sign up / sign in (email + password, sessions via secure http-only cookie)
- Fund wallet (simulated deposit → wallet credited)
- Give tithe, offering, or to a project — **from any church** (cross-church), with
  **giver-covers-fee** (church receives the full gift; 1.5% platform fee added on top)
- Live fee/total breakdown, anonymous giving, wallet-balance guardrail
- Dashboard (balance, given this month/all-time, church context, featured projects)
- Full history

**Church**
- Dashboard: available balance, received this month, giver count, source breakdown
- Create / pause / resume projects with goals and progress
- Tithe & offering **pay-points** with a QR + shareable link
- Request a **payout** to a bank account (simulated transfer, ledger debit)

**Under the hood**
- **Double-entry ledger**: balances are never stored — they're derived from append-only
  `LedgerEntry` rows. Every gift posts a balanced set (debit giver, credit church, credit fee).
- **Multi-currency-ready** schema (NGN default).
- Amounts stored as **BigInt in kobo** (smallest unit).

---

## Deploy to Vercel

1. **Push this folder to a Git repo** (GitHub/GitLab/Bitbucket).
2. **Create a Postgres database.** In the Vercel dashboard: *Storage → Create → Postgres*
   (or use a free [Neon](https://neon.tech) DB). Copy its connection string.
3. **Import the repo into Vercel** (*Add New → Project*). Framework preset: **Next.js** (auto-detected).
4. **Set environment variables** (Project → Settings → Environment Variables):
   - `DATABASE_URL` → your Postgres connection string (use the **pooled** string if offered)
   - `SESSION_SECRET` → a long random string (`openssl rand -base64 32`)
5. **Deploy.** The build runs `prisma generate && next build` automatically.
6. **Initialise the database** (once). From your machine, pointing at the production DB:
   ```bash
   # put the production DATABASE_URL in your local .env, then:
   npm run db:push
   npm run db:seed        # optional: loads the demo church + member
   ```
   (Or run these against the DB however you prefer.)

That's it — your live URL serves the same app.

---

## Swapping in real Paystack / Flutterwave

All payment calls go through `src/lib/payments/provider.ts` (the `PaymentProvider`
interface). `src/lib/payments/mock.ts` is the current implementation. To go live:

1. Add a `PaystackProvider` implementing the same interface (init charge → redirect to
   `authorizationUrl`, verify via webhook + `verifyTransaction`).
2. Point `paymentProvider` at it.
3. Add a webhook route to confirm charges before crediting wallets (never trust the client).

The ledger, giving, and payout code doesn't change.

---

## Project layout

```
prisma/            schema.prisma (data model) + seed.ts (demo data)
src/app/           routes: landing, /login, /signup, /app/member/*, /app/church/*
src/app/actions/   server actions: auth, giving, church (payments + ledger writes)
src/lib/           prisma, auth (JWT sessions), ledger (double-entry), money, payments/
src/components/    UI kit + member/church/auth components
```

## Notes for production hardening

- `next.config.js` sets `typescript.ignoreBuildErrors` and `eslint.ignoreDuringBuilds`
  to **true** so the demo builds without snags. Re-enable both for production.
- Deposits and payouts are modelled as single-sided ledger entries (money entering/
  leaving via external rails). A production system pairs these with a cash/settlement
  account and reconciles against provider settlements nightly.
- Add: church KYC/verification gating, receipts (PDF), recurring giving jobs, admin
  console, and real webhooks — these are specified in the Phase-0 design docs.
