# DevStash — Architecture

How the application is put together today. This describes what exists in the
codebase, not the roadmap — see `context/project-overview.md` for the wider plan.

---

## 1. System overview

DevStash is a single Next.js application. There is no separate API service: server
components query PostgreSQL directly through Prisma, and the rendered HTML is sent
to the browser.

```mermaid
flowchart LR
  Browser["Browser"]
  subgraph Next["Next.js 16 (App Router)"]
    RSC["Server Components<br/>src/app/**"]
    DB["Query modules<br/>src/lib/db/*"]
    Client["Client Components<br/>sidebar, collapsible"]
  end
  Prisma["Prisma Client 7<br/>+ @prisma/adapter-pg"]
  Neon[("Neon PostgreSQL")]

  Browser -->|HTTP request| RSC
  RSC --> DB
  DB --> Prisma
  Prisma -->|pooled connection| Neon
  RSC -->|HTML + RSC payload| Browser
  Client -.->|hydrates| Browser
```

**Key decision:** reads happen in server components. The API
routes are Better Auth's (`/api/auth/*`), two for Stripe and three for AI, and changes go
through the Server Actions in `src/actions/`.
`context/coding-standards.md` reserves API routes for webhooks, uploads and
third-party integrations.

---

## 2. Directory layout

```
devstash/
├── prisma/
│   ├── schema.prisma          # single source of truth for the data model
│   ├── migrations/            # committed SQL migrations
│   ├── seed-data.ts           # typed demo dataset
│   └── seed.ts                # idempotent seeding logic
├── scripts/
│   └── test-db.ts             # standalone connectivity check (npm run db:test)
├── assets/fonts/              # Geist, for the preview image
├── src/
│   ├── app/
│   │   ├── layout.tsx         # root layout, dark mode, fonts, metadata
│   │   ├── page.tsx           # home page (static)
│   │   ├── opengraph-image.tsx # preview image for shared links
│   │   └── (app)/             # signed-in pages; not part of the URL
│   │       ├── layout.tsx     # sidebar + header shell
│   │       ├── dashboard/     # the dashboard (async server component)
│   │       └── profile/       # account details, password, deletion
│   ├── components/
│   │   ├── dashboard/         # feature components
│   │   └── ui/                # shadcn/ui primitives
│   ├── hooks/
│   ├── lib/
│   │   ├── db/                # query modules — the only place Prisma is used
│   │   ├── prisma.ts          # Prisma client singleton
│   │   ├── format.ts          # display helpers
│   │   └── mock-data.ts       # legacy UI scaffolding (no longer used)
│   └── generated/prisma/      # generated client — gitignored
├── prisma.config.ts           # Prisma 7 config (schema, migrations, seed, datasource)
└── context/                   # project context docs for AI-assisted work
```

---

## 3. Data model

```mermaid
erDiagram
  User       ||--o{ Item       : owns
  User       ||--o{ Collection : owns
  User       ||--o{ Tag        : owns
  User       ||--o{ ItemType   : "owns (custom only)"
  User       ||--o{ Account    : "better auth"
  User       ||--o{ Session    : "better auth"
  Collection ||--o{ Item       : contains
  ItemType   ||--o{ Item       : categorises
  Item       ||--o{ ItemTag    : has
  Tag        ||--o{ ItemTag    : labels
```

Notable rules encoded in `prisma/schema.prisma`:

| Rule | Detail |
| --- | --- |
| Cascade deletes | Deleting a `User` removes their items, collections, tags, accounts and sessions. Deleting an `Item` or `Tag` removes its `ItemTag` links. |
| `SetNull` | Deleting a `Collection` leaves its items intact and un-collected (`collectionId → null`). |
| Restricted | An `ItemType` cannot be deleted while items reference it. |
| System types | The 7 built-in types (Snippet, Prompt, Note, Command, File, Image, Link) have `isSystem: true` and `userId: null`, so they are shared by every user. |
| Uniqueness | `Tag` and `Collection` names are unique **per user**, not globally. |

### Two different "type" concepts

A recurring source of confusion, so it is worth stating plainly:

- **`ItemType`** — Snippet, Prompt, Note, … Carries `icon` and `color`. This drives
  the accent border and icons in the UI.
- **`Item.contentType`** — only `"text"` or `"file"`. Decides whether the card body
  shows a content preview or a file chip. It has no colour.

---

## 4. The database layer

Everything that touches Prisma lives in `src/lib/db/`. Components never import the
Prisma client directly.

```mermaid
flowchart TD
  Page["dashboard/page.tsx"] --> Collections["db/collections.ts"]
  Page --> Items["db/items.ts"]
  Shell["AppSidebar"] --> Collections
  Shell --> Items
  Shell --> Types["db/item-types.ts"]
  Shell --> User["db/user.ts"]
  TopBar["TopBar"] --> User
  TopBar --> Collections
  Collections --> Types
  Collections --> User
  Types --> User
  Types --> Client
  Items --> User
  Collections --> Client["lib/prisma.ts"]
  Items --> Client
  User --> Client
  Client --> Neon[("Neon")]
```

| Module | Exports |
| --- | --- |
| `db/user.ts` | `getCurrentUser()`, `getCurrentUserId()` |
| `db/item-types.ts` | `getItemTypes()` |
| `db/collections.ts` | `getCollections()` |
| `db/items.ts` | `getItemPage()` (one page of any filtered list), `getItemStats()` |
| `db/billing.ts` | `startCheckout()`, `openBillingPortal()`, `syncSubscription()` |
| `db/ai.ts` | `getStashContext()` — the collections and tags AI suggestions choose from |
| `db/plan.ts` | `createWithinPlan()` — enforces the free plan's limits when creating |

### Scoping to the signed-in user

Every query gets its owner from `getCurrentUser()`, which validates the Better Auth
session and redirects to `/sign-in` without one. This is the check that protects the
data; `src/proxy.ts` only redirects visitors with no session cookie early. Passwords
live on `Account`, not `User`. These modules import `server-only`, so the build fails
if a client component ever imports one.

The layout and page both need the user, collections and item totals, so
`getCurrentUser()`, `getItemTypes()`, `getCollections()` and `getItemStats()` are
wrapped in React's `cache()`: each runs once per request however many components
call it.

### Query design

- **No N+1.** Related `type`, `collection.name` and tags are resolved in the same
  query; tags are flattened from the `ItemTag` join rows to a plain `string[]`.
- **Aggregate in the database.** `getCollections()` runs a fixed three queries
  (plus the shared user lookup) regardless of how many items exist — item counts
  come from `_count`, and the per-collection type breakdown from a `groupBy`
  rather than loading every item.
- **Derived, not stored.** There is no `itemCount` column; the accent colour is
  computed from the most-used `ItemType` (ties broken by count, then name, so the
  colour is stable between renders).

---

## 5. Rendering

```mermaid
sequenceDiagram
  participant B as Browser
  participant P as dashboard/page.tsx
  participant D as src/lib/db/*
  participant N as Neon

  B->>P: GET /dashboard
  P->>D: Promise.all(collections, stats, pinned, recent)
  D->>N: SQL (parallel)
  N-->>D: rows
  D-->>P: typed view models
  P-->>B: HTML + RSC payload
```

- `/dashboard` is rendered per request because it reads the session. Check the build
  output: `ƒ` means dynamic, `○` means static.
- The dashboard layout awaits only the session, so redirects happen before anything is
  sent. The sidebar (`<Suspense>`) and page (`loading.tsx`) then stream in.
- The four dashboard queries run concurrently in a single `Promise.all`.
- Client components are the exception, not the rule — only the sidebar
  primitives and the collapsible group need `"use client"` (they use hooks and browser APIs).

---

## 6. Connections, environment and migrations

Neon exposes two endpoints, and they are used for different things.

```mermaid
flowchart LR
  subgraph App["Application runtime"]
    Runtime["src/lib/prisma.ts"]
  end
  subgraph CLI["Prisma CLI"]
    Migrate["migrate / studio / seed"]
  end
  Pooled[("Neon pooled endpoint<br/>*-pooler host")]
  Direct[("Neon direct endpoint")]

  Runtime -->|DATABASE_URL| Pooled
  Migrate -->|DIRECT_URL| Direct
```

| Variable | Endpoint | Used by | Why |
| --- | --- | --- | --- |
| `DATABASE_URL` | pooled (`-pooler`) | app runtime | Serverless functions exhaust direct connections. |
| `DIRECT_URL` | direct | Prisma CLI, migrations | Transaction pooling breaks migration statements. |

Both use `sslmode=verify-full`, which pins the current strict behaviour —
certificates are verified. `pg` v9 will make plain `sslmode=require` mean "encrypt
but do not verify", so being explicit avoids silently weakening TLS later.

`.env` is **not committed**. `prisma.config.ts` loads it via `dotenv/config`;
Prisma 7 no longer reads `.env` automatically.

### Migration workflow

Migrations only — never `db push`.

```bash
npm run db:migrate       # create + apply a migration in development
npm run db:deploy        # apply pending migrations (production)
npx prisma migrate status
```

Prisma 7 no longer generates or seeds automatically after `migrate`, so
`npm run db:generate` and `npx prisma db seed` are separate steps. A `postinstall`
hook runs `prisma generate`, because the generated client is gitignored and a
fresh clone would otherwise have no types.

### Seeding

`prisma/seed.ts` is idempotent: it upserts the demo user and system types, then
clears and recreates that user's collections, tags and items. Re-running never
duplicates rows or orphans renamed ones. The dataset lives separately in
`prisma/seed-data.ts` and uses relative `daysAgo` timestamps so "Recent Items"
never goes stale.

---

## 7. UI layer

```mermaid
flowchart TD
  Root["app/layout.tsx<br/>dark, fonts, metadata"] --> DL["(app)/layout.tsx"]
  DL --> SB["AppSidebar (async server)"]
  DL --> TB["TopBar"]
  DL --> Page["dashboard/page.tsx"]
  Page --> Stat["StatCard ×4"]
  Page --> Coll["CollectionCard ×N"]
  Page --> Item["ItemCard ×N"]
  Coll --> TI["TypeIcon"]
  Item --> TI
```

- **Tailwind CSS v4**, configured in CSS via `@theme` in `src/app/globals.css`.
  There is deliberately **no `tailwind.config.ts`** — that is v3 syntax.
- **shadcn/ui** on the `base-nova` style, built on Base UI (`@base-ui/react`).
  Note that these primitives use a **`render` prop**, not Radix's `asChild`:
  ```tsx
  <SidebarMenuButton render={<Link href="/items/snippets" />}>
  ```
- **Dark mode** is applied by putting `dark` on `<html>` in the root layout.
- Type colours come from data, so they are applied with inline `style` rather than
  Tailwind classes — a deliberate, documented exception to the "no inline styles"
  standard.

---

## 8. Current state

The whole dashboard — main area, sidebar and top bar — reads from the database.
Nothing imports `src/lib/mock-data.ts` any more; it is kept for reference.

Not built yet: uploads of files other than images, and AI explanations of saved code.

### Image uploads

Images are in Neon Object Storage, in a private bucket (`src/lib/storage.ts`).

1. The browser makes a small version, and asks `startImageUpload()` for two links.
2. It sends both files straight to storage, under `pending/<user>/`.
3. `createItem()` copies them to `files/<user>/`, then checks the copies' type and
   size, and creates the item. The copies are checked, not the originals, because
   the upload links still work for a while.

`toItemWithMeta()` turns the stored names into links that expire. A link stays the
same all day, so browsers can reuse the image. Deleting an item or account also
deletes its files.

### Billing

Payment details are only ever entered on Stripe's own pages.

1. `createCheckout()` opens Stripe Checkout. Someone who already has a subscription
   gets Stripe's billing page (the customer portal) instead, so nobody pays twice.
2. Stripe reports every change to `/api/stripe/webhook`, which checks the signature.
3. `syncSubscription()` asks Stripe for the current state and saves it on the `User`,
   including `isPro`. It doesn't trust the event's contents, because events can come
   late, twice or in the wrong order. A failure returns 500, so Stripe tries again.
4. `/api/billing/return` does the same when someone comes back from Stripe, so the
   page is right even before the webhook arrives.

A late payment (`past_due`) keeps Pro while Stripe retries it. Deleting an account
cancels the subscription first, and doesn't go ahead if that fails.

### AI help

Pro users get three kinds of help in the item form. Each is a route in `src/app/api/ai/`.

| Route | Does |
| --- | --- |
| `draft` | Writes a whole item from a short description |
| `details` | Suggests a type, title, description, language, tags and collection, and gives one tip |
| `improve` | Writes a better version of the content, or only makes the change in the tip |

- They are routes, not Server Actions, because the browser runs actions one at a time:
  saving would have to wait for the answer.
- `createAiRoute()` checks the session, Pro and the input, and counts the request: 100
  per user in 24 hours, in the `RateLimit` table.
- `maskSecrets()` replaces what looks like a password or key before anything is sent, and
  puts it back in the answer. It can't recognize every secret.
- `src/lib/ai.ts` uses OpenAI, or free OpenRouter models for testing when only
  `OPENROUTER_API_KEY` is set. The model answers in a fixed shape, which `cleanDetails()`
  then fits to the form's limits. The service is asked not to
  store the responses, but free models may keep them anyway.
- Answers only change the form, with Undo. Nothing is saved until the user submits it.
- `getAiAccess()` hides all of it when neither key is set.

---

## 9. Conventions

- Server components by default; `"use client"` only for interactivity.
- Query modules under `src/lib/db/` are the only consumers of Prisma. This nests one
  level deeper than the `src/lib/[utility].ts` convention, intentionally, to keep
  queries separate from general utilities.
- Explicit interfaces for view models; no `any`.
- Migrations are committed; `.env` and `src/generated/` are not.

See `context/coding-standards.md` for the full set.
