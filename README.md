# 🗄️ DevStash

> **Store Smarter. Build Faster.**

A centralized knowledge hub for the things developers scatter across too many
places — code snippets, AI prompts, terminal commands, notes, images and links — in
one searchable workspace.

---

## Features

- 🧩 **Six kinds of items**: snippets, prompts, notes, commands, images and links, each
  with a description, tags and an optional collection
- ✍️ **Code editor** with line numbers and syntax highlighting for snippets and commands
- 🖼️ **Image uploads**: choose, drop or paste. Up to 5 MB each and 50 MB per user
- 🗂️ **Collections** that can mix every type of item
- 🔍 **Search** across titles, descriptions, content, links, file names, languages, tags and
  types. Press `⌘K` on a Mac or `Ctrl+K` elsewhere
- ⭐ **Favorites, pinned items and recently used** items
- 🤖 **AI help** (Pro): write an item from a short description, suggest its details, or
  improve its content. Nothing is saved until you submit the form
- 🔐 **Accounts**: GitHub, Google or email and password, password reset, an email at
  every sign-in, and account deletion
- 💳 **Free and Pro plans**, paid by month or year through Stripe
- 📱 **Dark interface** that works on phones and computers

| | Free | Pro |
| --- | --- | --- |
| Price | €0 | €8 a month, or €72 a year |
| Items | 50 | Unlimited |
| Collections | 3 | Unlimited |
| Image storage | 50 MB | 50 MB |
| AI help | No | 100 requests in 24 hours |

### Not built yet

- Uploads of files other than images. The File type is listed in the app, but you can't
  create one.
- AI explanations of saved code
- Your own item types
- Import, and export as JSON or ZIP
- Automated tests. Features were checked by hand and in a headless browser.

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack) · React 19 |
| Language | TypeScript (strict) · Zod for validation |
| Database | Neon PostgreSQL · Prisma 7 with the `pg` driver adapter |
| Sign-in | Better Auth, with sessions in the database |
| Image storage | Neon Object Storage, through the AWS S3 SDK |
| Payments | Stripe Checkout, customer portal and webhooks |
| AI | OpenAI (`gpt-6-luna`), or free OpenRouter models for testing |
| Email | Resend |
| Styling | Tailwind CSS v4 · shadcn/ui (Base UI) · lucide-react |
| Code editor | CodeMirror 6 |

## How it fits together

```mermaid
flowchart LR
  Browser["Browser"]
  subgraph Next["Next.js"]
    Pages["Server components<br/>read data"]
    Actions["Server Actions<br/>change data"]
    Routes["API routes<br/>sign-in, AI, Stripe"]
  end
  DB[("Neon PostgreSQL")]
  Files[("Neon Object Storage")]
  Services["Stripe, OpenAI, Resend"]

  Browser --> Pages --> DB
  Browser --> Actions --> DB
  Browser --> Routes --> DB
  Actions --> Files
  Actions --> Services
  Routes --> Services
  Browser -->|images, with links that expire| Files
```

It is one Next.js app, without a separate API service. See
[architecture.md](./architecture.md) for the full picture.

---

## Getting started

### Prerequisites

- Node.js 20.19+, 22.12+ or 24+ (developed on 24)
- A [Neon](https://neon.tech) project, for the database and image storage
- A [GitHub OAuth app](https://github.com/settings/developers) with the callback URL
  `http://localhost:3000/api/auth/callback/github`

The rest is only needed for the features that use it:

| Service | Without it |
| --- | --- |
| [Google sign-in](#sign-in-with-google-optional) | The Google button is hidden |
| Neon Object Storage | Images can't be uploaded |
| [Resend](https://resend.com) | No sign-in or password reset emails |
| [Stripe](https://stripe.com) | Nobody can upgrade to Pro |
| [OpenAI](https://platform.openai.com) or [OpenRouter](https://openrouter.ai) | AI is hidden |

### 1. Install

```bash
git clone https://github.com/Devblaise/DevStash.git
cd DevStash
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
# Optional: shows "Continue with Google". Both are needed.
# GOOGLE_CLIENT_ID=""
# GOOGLE_CLIENT_SECRET=""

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
# OPENAI_API_KEY. They have a daily limit, and may keep or learn from what
# they are sent, so don't use this on the live site.
# OPENROUTER_API_KEY=""

# Optional: turns email and password sign-in off, leaving GitHub and Google. Use it on
# the live site until EMAIL_FROM is set, or people can't reset their passwords.
# EMAIL_PASSWORD_ENABLED="false"
```

The two database URLs are different on purpose:

- **`DATABASE_URL`** points at the pooled endpoint (the host containing `-pooler`).
  Serverless runtimes open many short-lived connections and would exhaust a direct
  endpoint.
- **`DIRECT_URL`** points at the direct endpoint. Migrations break under transaction
  pooling.
- **`sslmode=verify-full`** rather than `require`, so certificates are actually
  verified. In `pg` v9, plain `require` will stop verifying them.

#### Sign-in with Google (optional)

1. In the [Google Cloud Console](https://console.cloud.google.com/auth/overview), create or
   choose a project, and set up the consent screen with the audience "External".
2. Under "Clients", create an OAuth client of the type "Web application".
3. Add `http://localhost:3000/api/auth/callback/google` as an authorized redirect URI.
4. Copy the client ID and secret to `.env`, and restart the dev server.

While the app's publishing status is "Testing", only the test users you list under
"Audience" are sure to get in.

### 3. Create the schema and seed data

```bash
npm run db:migrate      # apply migrations
npm run db:test         # verify connectivity (prints row counts)
```

The migrations also add the built-in item types, so the app works without the seed.

`npx prisma db seed` is optional. It creates a demo user with sample items, but nobody can
sign in as that user, so you won't see the items in the app. Running it again resets only
that user's data, and it refuses to run in production.

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and create an account. Your stash
starts empty.

### 5. Payments (optional)

In a Stripe sandbox, create a product with a monthly and a yearly price, and put their ids
in `.env`. The prices shown in the app come from `PRO_PRICES` in `src/lib/plan.ts`, so keep
them equal to the ones in Stripe.

With the [Stripe CLI](https://docs.stripe.com/stripe-cli) installed, run this beside
the dev server, so renewals and cancellations reach your computer:

```bash
npm run stripe:listen
```

It uses the key in `.env`, not the account the CLI is signed in to. It prints the
`STRIPE_WEBHOOK_SECRET`. Pay with card `4242 4242 4242 4242`, any future date and any CVC.

### 6. Try AI without paying (optional)

AI is for Pro users, so upgrade with the test card first. Then set `OPENAI_API_KEY`, or
`OPENROUTER_API_KEY` to use free models, and restart the dev server. Free models are slow,
and may keep what they are sent.

---

## Going live

1. Set every variable from step 2 on your host, with live keys, a new
   `BETTER_AUTH_SECRET` and your own address as `BETTER_AUTH_URL`. Set them before
   building, because the home page is made during the build.
2. Run `npm run db:deploy` before the new version starts.
3. Create a GitHub OAuth app with the callback URL
   `https://YOUR-DOMAIN/api/auth/callback/github`. For Google, create a separate client
   with `https://YOUR-DOMAIN/api/auth/callback/google`, and publish the app under
   "Audience".
4. Create a private bucket called `devstash-uploads` on the live Neon branch, and let it
   accept browser uploads only from your domain.
5. Verify your domain in Resend and set `EMAIL_FROM`. Until then, set
   `EMAIL_PASSWORD_ENABLED="false"`.
6. In Stripe, create a live product with both prices, and a secret key that can only
   write Customers, Checkout Sessions, Subscriptions and the customer portal.
7. Add a webhook endpoint for `https://YOUR-DOMAIN/api/stripe/webhook` with the events
   in `src/app/api/stripe/webhook/route.ts`, and set the four `STRIPE_...` settings.
8. In Stripe's settings, save the customer portal, cancel subscriptions once all
   payment retries fail or a payment is disputed, and turn on emails for failed payments.

Stripe's live mode and OpenAI itself haven't been tested yet, so try both first.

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
prisma/           schema, migrations, seed
scripts/          database connectivity check
src/app/          pages and API routes (App Router)
src/actions/      Server Actions: every change to items, collections, images and billing
src/components/   components by feature, and shadcn/ui primitives in ui/
src/hooks/        client-side logic shared by components
src/lib/          auth, AI, storage, payments, email and helpers
src/lib/db/       database queries
src/lib/validation/  Zod schemas shared by forms and the server
context/          project docs, feature specs and history
```

Full breakdown in [architecture.md](./architecture.md).

---

## Known gaps

- On phones, a collection can only be created from the sidebar or an empty dashboard.
- Image uploads were tested in Chromium only, not in Safari or Firefox.
- Nothing limits how many image uploads a user can start, only how much is kept.
- `npm audit` listed 4 packages on 2026-12-31, all used by Prisma's command line.
- `src/lib/mock-data.ts` is no longer used and is kept for reference.

## Documentation

| Doc | Contents |
| --- | --- |
| [architecture.md](./architecture.md) | How the app is built |
| `context/project-overview.md` | Product vision, plans and roadmap |
| `context/coding-standards.md` | TypeScript, React, Next.js, Tailwind, database rules |
| `context/ai-interaction.md` | Workflow for AI-assisted development |
| `context/current-feature.md` | The latest feature, plus project history |
| `context/features/` | The spec each feature was built from; not updated afterwards |
