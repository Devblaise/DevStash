# 🗄️ DevStash

> **Store Smarter. Build Faster.**

A centralized knowledge hub for the things developers scatter across too many
places — code snippets, AI prompts, terminal commands, notes, files, images and
links — in one searchable workspace.

---

## Status

Early development. The dashboard reads from a real PostgreSQL database, and users
sign in with GitHub or an email and password. They can create, edit
and search their items, and Pro users get AI help with writing them; uploads of other files than images are not implemented yet — see [Roadmap](#roadmap).

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack) · React 19 |
| Language | TypeScript (strict) |
| Database | Neon PostgreSQL (serverless) |
| ORM | Prisma 7 with the `pg` driver adapter |
| Styling | Tailwind CSS v4 · shadcn/ui (Base UI) |
| Icons | lucide-react |

## How it fits together

```mermaid
flowchart LR
  Browser["Browser"]
  RSC["Next.js server components"]
  DB["src/lib/db/*<br/>query modules"]
  Prisma["Prisma 7"]
  Neon[("Neon PostgreSQL")]

  Browser -->|request| RSC
  RSC --> DB --> Prisma --> Neon
  RSC -->|HTML| Browser
```

Server components query the database directly through Prisma — there is no separate
API layer. See [architecture.md](./architecture.md) for the full picture.

---

## Getting started

### Prerequisites

- Node.js 20+ (developed on 24)
- A [Neon](https://neon.tech) PostgreSQL database

### 1. Install

```bash
npm install
```

`postinstall` runs `prisma generate` automatically — the generated client is
gitignored, so this step is required on a fresh clone.

### 2. Configure environment

Create a `.env` file in the project root:

```bash
# Pooled connection — used by the app at runtime
DATABASE_URL="postgresql://USER:PASSWORD@HOST-pooler.REGION.aws.neon.tech/neondb?sslmode=verify-full&channel_binding=require"

# Direct (unpooled) connection — used by the Prisma CLI and migrations
DIRECT_URL="postgresql://USER:PASSWORD@HOST.REGION.aws.neon.tech/neondb?sslmode=verify-full&channel_binding=require"

# Sign-in. Use a different secret for local and live: openssl rand -base64 32
BETTER_AUTH_SECRET=""
BETTER_AUTH_URL="http://localhost:3000"
GITHUB_CLIENT_ID=""
GITHUB_CLIENT_SECRET=""

# Image storage, from Connect > Storage in the Neon Console. Each Neon branch has
# its own keys, and needs a private bucket called "devstash-uploads".
AWS_ENDPOINT_URL_S3=""
AWS_REGION=""
AWS_ACCESS_KEY_ID=""
AWS_SECRET_ACCESS_KEY=""

# Email. Without EMAIL_FROM, emails only reach the Resend account owner.
RESEND_API_KEY=""
# EMAIL_FROM="DevStash <security@yourdomain.com>"

# Payments. Use a sandbox's keys locally. The webhook secret comes from
# `npm run stripe:listen`, or for the live site from its endpoint in Stripe.
STRIPE_SECRET_KEY=""
STRIPE_WEBHOOK_SECRET=""
STRIPE_PRICE_ID_MONTHLY=""
STRIPE_PRICE_ID_YEARLY=""

# Optional: AI help for Pro users, from platform.openai.com. Without it, AI is
# hidden and the home page lists it as planned. Set it before building.
# OPENAI_API_KEY=""
# Or, for testing only: free models through openrouter.ai, used when there is no
# OPENAI_API_KEY. They allow 50 requests a day, and may keep or learn from what
# they are sent, so don't use this on the live site.
# OPENROUTER_API_KEY=""

# Optional: turns email and password sign-in off, leaving GitHub only. Use it on
# the live site until EMAIL_FROM is set, or people can't reset their passwords.
# EMAIL_PASSWORD_ENABLED="false"
```

Two URLs, on purpose:

- **`DATABASE_URL`** points at the pooled endpoint (the host containing `-pooler`).
  Serverless runtimes open many short-lived connections and would exhaust a direct
  endpoint.
- **`DIRECT_URL`** points at the direct endpoint. Migrations break under transaction
  pooling.
- **`sslmode=verify-full`** rather than `require`, so certificates are actually
  verified. In `pg` v9, plain `require` will stop verifying them.

### 3. Create the schema and seed data

```bash
npm run db:migrate      # apply migrations
npx prisma db seed      # load the demo dataset
npm run db:test         # verify connectivity (prints row counts)
```

The seed is idempotent — re-run it any time to reset the demo data.

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000/dashboard](http://localhost:3000/dashboard).

### 5. Payments

With the [Stripe CLI](https://docs.stripe.com/stripe-cli) installed, run this beside
the dev server, so renewals and cancellations reach your computer:

```bash
npm run stripe:listen
```

It uses the key in `.env`, not the account the CLI is signed in to. It prints the
`STRIPE_WEBHOOK_SECRET`. Pay with card `4242 4242 4242 4242`, any future date and any CVC.

For the live site:

1. Run `npm run db:deploy`.
2. In Stripe, create a live product with both prices, and a secret key that can only
   write Customers, Checkout Sessions, Subscriptions and the customer portal.
3. Add a webhook endpoint for `https://YOUR-DOMAIN/api/stripe/webhook` with the events
   in `src/app/api/stripe/webhook/route.ts`, and set the four `STRIPE_...` settings.
4. In Stripe's settings, save the customer portal, cancel subscriptions once all
   payment retries fail or a payment is disputed, and turn on emails for failed payments.

---

## Scripts

| Script | Does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run db:migrate` | Create and apply a migration (development) |
| `npm run db:deploy` | Apply pending migrations (production) |
| `npm run db:generate` | Regenerate the Prisma client |
| `npm run db:studio` | Open Prisma Studio |
| `npm run db:test` | Connectivity check with row counts |
| `npm run stripe:listen` | Forward Stripe events to the dev server |

> **Migrations only.** Never `prisma db push` — we keep a dev branch and a
> production branch in Neon, and every schema change ships as a committed migration.

---

## Project structure

```
prisma/          schema, migrations, seed
scripts/         standalone maintenance scripts
src/app/         routes (App Router)
src/components/  dashboard components + shadcn/ui primitives
src/lib/db/      query modules — the only place Prisma is used
src/lib/         client singleton, formatters, legacy mock data
context/         project context docs
```

Full breakdown in [architecture.md](./architecture.md).

---

## Features

Built:

- 🌙 Dark-mode dashboard with a collapsible, mobile-aware sidebar
- 🗂️ Collections with real item counts and an accent colour derived from their dominant type
- 📌 Pinned and recent items in pages, with code previews, tags and file chips
- 🧩 Seven item types — Snippet, Prompt, Note, Command, File, Image, Link
- 🔐 GitHub and email sign-in, password reset and sign-in emails
- ✍️ Creating, editing and deleting items and collections
- 🖼️ Image uploads: choose, drop or paste, with small versions on the cards
- 🔍 Search across titles, content, tags and types
- 💳 Free and Pro plans, paid through Stripe

Not yet:

- 📎 Uploads of other files
- 🤖 AI: auto-tagging, summaries, explain code, prompt optimisation

## Roadmap

```mermaid
flowchart LR
  A["Dashboard UI"] --> B["Database + seed"]
  B --> C["Sidebar on real data"]
  C --> D["Auth"]
  D --> E["Items CRUD"]
  E --> F["Search"]
  F --> G["AI features"]
  G --> H["Billing"]

  style A fill:#065f46,color:#fff
  style B fill:#065f46,color:#fff
  style C fill:#065f46,color:#fff
  style D fill:#065f46,color:#fff
  style E fill:#065f46,color:#fff
  style F fill:#065f46,color:#fff
  style H fill:#065f46,color:#fff
```

Green is done. Detail lives in `context/project-overview.md`.

---

## Known gaps

The sidebar's Favorites, Recently Used, type and collection links lead to pages that
do not exist yet. `src/lib/mock-data.ts` is no longer used but is kept for reference.

## Documentation

| Doc | Contents |
| --- | --- |
| [architecture.md](./architecture.md) | How the app is built |
| `context/project-overview.md` | Product vision, data model, monetisation |
| `context/coding-standards.md` | TypeScript, React, Next.js, Tailwind, database rules |
| `context/ai-interaction.md` | Workflow for AI-assisted development |
| `context/current-feature.md` | What is being worked on, plus project history |
