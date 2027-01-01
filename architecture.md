# DevStash — Architecture

How the application is put together today. This describes what exists in the
codebase, not the roadmap — see `context/project-overview.md` for the wider plan.

---

## 1. System overview

DevStash is a single Next.js application, without a separate API service. Pages read the
database in server components, and changes go through Server Actions.

```mermaid
flowchart LR
  Browser["Browser"]
  subgraph Next["Next.js 16 (App Router)"]
    Proxy["src/proxy.ts<br/>early redirect"]
    RSC["Server components<br/>src/app"]
    Actions["Server Actions<br/>src/actions"]
    Routes["API routes<br/>src/app/api"]
    Lib["src/lib and src/lib/db"]
  end
  Neon[("Neon PostgreSQL")]
  Files[("Neon Object Storage")]
  Stripe["Stripe"]
  AI["OpenAI"]
  Resend["Resend"]

  Browser -->|signed-in pages| Proxy --> RSC
  Browser -->|changes| Actions
  Browser -->|sign-in, AI| Routes
  Stripe -->|webhook| Routes
  RSC --> Lib
  Actions --> Lib
  Routes --> Lib
  Lib -->|Prisma 7| Neon
  Lib --> Files
  Lib --> Stripe
  Lib --> AI
  Lib --> Resend
  Browser -->|images, with links that expire| Files
```

| Kind of work | Where | Why |
| --- | --- | --- |
| Reading data | Server components | No extra request, and no data code in the browser |
| Changing data | `src/actions/` | Checks the user, then refreshes the page's data |
| Sign-in | `/api/auth/*` | Better Auth's own routes, so its rate limits apply |
| AI | `/api/ai/*` | Can be canceled, and doesn't hold up saving |
| Stripe | `/api/stripe/webhook`, `/api/billing/return` | Called by Stripe, or on the way back from it |

---

## 2. Directory layout

```
devstash/
├── prisma/
│   ├── schema.prisma          # single source of truth for the data model
│   ├── migrations/            # committed SQL migrations
│   ├── seed-data.ts           # typed demo dataset
│   └── seed.ts                # idempotent seeding logic
├── scripts/test-db.ts         # connectivity check (npm run db:test)
├── assets/fonts/              # Geist, for the preview image
├── src/
│   ├── proxy.ts               # redirects visitors without a session cookie
│   ├── app/
│   │   ├── page.tsx           # home page (static)
│   │   ├── opengraph-image.tsx # preview image for shared links
│   │   ├── sign-in/ register/ forgot-password/ reset-password/
│   │   ├── (app)/             # signed-in pages; not part of the URL
│   │   └── api/               # auth, ai, stripe and billing routes
│   ├── actions/               # items, collections, images, billing
│   ├── components/
│   │   ├── ai/ auth/ billing/ code/ collections/
│   │   ├── dashboard/ home/ items/ profile/
│   │   └── ui/                # shadcn/ui primitives
│   ├── hooks/                 # client-side logic shared by components
│   ├── lib/
│   │   ├── db/                # database queries
│   │   ├── validation/        # Zod schemas shared by forms and the server
│   │   ├── auth.ts            # Better Auth config
│   │   ├── ai.ts stripe.ts storage.ts email.ts # one per outside service
│   │   ├── plan.ts            # free plan limits and prices
│   │   └── prisma.ts          # Prisma client singleton
│   ├── types/actions.ts       # the result every action returns
│   └── generated/prisma/      # generated client — gitignored
├── prisma.config.ts           # Prisma 7 config (schema, migrations, seed, datasource)
└── context/                   # project docs, feature specs and history
```

### Pages

| Path | Shows |
| --- | --- |
| `/` | Home page, for everyone |
| `/sign-in`, `/register` | Sign-in and sign-up forms |
| `/forgot-password`, `/reset-password` | Password reset |
| `/dashboard` | Totals, pinned items, recent items and recent collections |
| `/items/[type]` | Every item of one type, e.g. `/items/snippets` |
| `/collections/[id]` | One collection's items |
| `/favorites` | Favorite collections and items |
| `/recently-used` | Items the user opened, last opened first |
| `/search?q=...` | Search results |
| `/profile` | Account details, plan, usage, password and account deletion |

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

Two more tables stand alone: `Verification` holds password reset tokens, and `RateLimit`
holds counters for sign-in and AI.

Notable rules encoded in `prisma/schema.prisma`:

| Rule | Detail |
| --- | --- |
| Cascade deletes | Deleting a `User` removes their items, collections, tags, accounts and sessions. Deleting an `Item` or `Tag` removes its `ItemTag` links. |
| `SetNull` | Deleting a `Collection` leaves its items intact and un-collected (`collectionId → null`). |
| Restricted | An `ItemType` cannot be deleted while items reference it. |
| System types | The 7 built-in types (Snippet, Prompt, Note, Command, File, Image, Link) have `isSystem: true` and `userId: null`, so they are shared by every user. |
| Uniqueness | `Tag` and `Collection` names are unique **per user**, not globally. |
| Storage names | `Item.fileKey` and `thumbnailKey` are names in object storage, not addresses. |
| Two dates | `updatedAt` changes when an item is edited, `lastOpenedAt` when it is opened. Opening, pinning or favoriting keeps `updatedAt`, so the item doesn't move in Recent Items. |
| Billing | `isPro` and the `subscription...` columns are copies of what Stripe says. |

The File type exists in the database and the sidebar, but users can't create one yet.
Nobody can create their own types yet either, though the schema allows it.

### Two different "type" concepts

A recurring source of confusion, so it is worth stating plainly:

- **`ItemType`** — Snippet, Prompt, Note, … Carries `icon` and `color`. This drives
  the accent border and icons in the UI.
- **`Item.contentType`** — only `"text"` or `"file"`. Decides whether the card body
  shows a content preview or a file chip. It has no colour.

---

## 4. The database layer

Queries for pages live in `src/lib/db/`, and the writes for items and collections in
`src/actions/`. Prisma is also used by Better Auth (`src/lib/auth.ts`) and the two
counters (`sign-in-limit.ts`, `ai-limit.ts`). Components never import the client.

| Module | Main exports |
| --- | --- |
| `db/user.ts` | `getSession()`, `getCurrentUser()`, `getCurrentUserId()`, `hasPassword()` |
| `db/item-types.ts` | `getItemTypes()` |
| `db/collections.ts` | `getCollections()`, `getCollection()` |
| `db/items.ts` | `getItemPage()` (one page of any filtered list), `getSearchFilter()`, `getItemStats()`, `getItemTypeCounts()` |
| `db/plan.ts` | `createWithinPlan()`, `requireStorageSpace()`, `lockUser()` |
| `db/billing.ts` | `startCheckout()`, `openBillingPortal()`, `syncSubscription()`, `getBillingDetails()` |
| `db/ai.ts` | `getStashContext()` — the collections and tags AI suggestions choose from |

### Scoping to the signed-in user

Every query gets its owner from `getCurrentUser()`, which validates the Better Auth
session and redirects to `/sign-in` without one. This is the check that protects the
data; `src/proxy.ts` only redirects visitors with no session cookie early. Passwords
live on `Account`, not `User`. These modules import `server-only`, so the build fails
if a client component ever imports one.

The layout and page both need the user, collections and item totals, so
`getCurrentUser()`, `getItemTypes()`, `getItemTypeCounts()`, `getCollections()` and
`getItemStats()` are wrapped in React's `cache()`: each runs once per request however
many components call it.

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
- **Pages.** Lists show 12 entries per page and dashboard sections 6
  (`src/lib/pagination.ts`). A page past the end shows the last one.
- **Search** needs every word to be found in at least one field. It uses `contains`, not
  a full-text index.

### Changing data

```mermaid
sequenceDiagram
  participant F as Form
  participant A as Server Action
  participant R as runForUser()
  participant N as Neon

  F->>A: values
  A->>R: work(userId)
  R->>R: getCurrentUser(), or redirect to /sign-in
  R->>R: validate with Zod
  R->>N: change only rows with this userId
  R-->>F: { success, data, error } and fresh page data
```

- The form and the server use the same Zod schemas from `src/lib/validation/`.
- Another user's item gives the same "no longer exists" message as a missing one.
- `createWithinPlan()` locks the user's row, counts, then creates, all in one
  transaction. Requests sent at the same time can't pass the free plan's limits.

---

## 5. Rendering

```mermaid
sequenceDiagram
  participant B as Browser
  participant P as dashboard/page.tsx
  participant D as src/lib/db/*
  participant N as Neon

  B->>P: GET /dashboard
  P->>D: Promise.all(user, collections, stats, pinned, recent)
  D->>N: SQL (parallel)
  N-->>D: rows
  D-->>P: typed view models
  P-->>B: HTML + RSC payload
```

- The signed-in pages are rendered per request because they read the session. The home
  page is static. In the build output, `ƒ` means dynamic and `○` means static.
- The `(app)` layout awaits only the session, so redirects happen before anything is
  sent. The sidebar (`<Suspense>`) and page (`loading.tsx`) then stream in.
- The dashboard's queries run concurrently in a single `Promise.all`.
- Client components are for interaction: forms, dialogs, the item drawer, the code editor
  and the home page demos.
- `error.tsx`, `global-error.tsx` and `not-found.tsx` handle failures and missing pages.

---

## 6. Connections, environment and migrations

Neon exposes two endpoints, and they are used for different things.

```mermaid
flowchart LR
  subgraph App["App and scripts"]
    Runtime["src/lib/prisma.ts"]
    Scripts["seed / db:test"]
  end
  subgraph CLI["Prisma CLI"]
    Migrate["migrate / studio"]
  end
  Pooled[("Neon pooled endpoint<br/>*-pooler host")]
  Direct[("Neon direct endpoint")]

  Runtime -->|DATABASE_URL| Pooled
  Scripts -->|DATABASE_URL| Pooled
  Migrate -->|DIRECT_URL| Direct
```

| Variable | Endpoint | Used by | Why |
| --- | --- | --- | --- |
| `DATABASE_URL` | pooled (`-pooler`) | app runtime, seed, `db:test` | Serverless functions exhaust direct connections. |
| `DIRECT_URL` | direct | Prisma CLI, migrations | Transaction pooling breaks migration statements. |

Both use `sslmode=verify-full`, which pins the current strict behaviour —
certificates are verified. `pg` v9 will make plain `sslmode=require` mean "encrypt
but do not verify", so being explicit avoids silently weakening TLS later.

`.env` is **not committed**. `prisma.config.ts` loads it via `dotenv/config`;
Prisma 7 no longer reads `.env` automatically.

The [README](./README.md#2-configure-environment) lists every other setting. The
storage, Stripe and AI clients are created on first use, so the app builds without
their keys.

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
never goes stale. It refuses to run in production, and the demo user has no password, so
nobody can sign in as it. The built-in item types also come from a migration, so a
database works without the seed.

---

## 7. UI layer

```mermaid
flowchart TD
  Root["app/layout.tsx<br/>dark, fonts, metadata"] --> Home["page.tsx<br/>home page"]
  Root --> Auth["sign-in, register, ...<br/>AuthCard"]
  Root --> DL["(app)/layout.tsx"]
  DL --> SB["AppSidebar"]
  DL --> TB["TopBar<br/>search, new buttons, user menu"]
  DL --> Page["page.tsx"]
  DL --> Drawer["ItemDrawer<br/>view, edit, delete"]
  Page --> Coll["CollectionCard"]
  Page --> Item["ItemCard"]
  Item -->|opens| Drawer
  SB --> New["NewItemDialog"]
  New --> Form["ItemForm<br/>code editor, image field, AI help"]
  Drawer --> Form
```

- **The item drawer lives in the layout** (`ItemDrawerProvider`), because its card can
  disappear while it is open, e.g. after unpinning.
- **Code** is edited in CodeMirror 6, which loads only when needed; a plain text box is
  used until then. Cards highlight their code on the server (`CodePreview`), with the same
  highlighter, so they need no extra download.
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

## 8. Features in detail

### Sign-in

Better Auth (`src/lib/auth.ts`) handles GitHub, Google, and email and password.
Sessions are stored in the database. Google is off, and its button hidden, until both
`GOOGLE_...` settings are set.

- **Rate limits:** Better Auth limits requests per IP address. `sign-in-limit.ts` adds 10
  attempts per email in 15 minutes, because an attacker can change their IP address.
- **No hints:** signing up or asking for a reset gives the same answer whether or not the
  email has an account.
- **Same email, two providers:** GitHub and Google open the same account when both have
  confirmed the email. A password account isn't joined this way, because its email was
  never confirmed: someone else could have registered it first.
- **Password reset:** links work once, for 1 hour, and a reset signs out every device.
- **Emails** are sent through Resend after the response (`after()`), so nobody waits for
  them. A failed email is logged and never blocks sign-in.
- **Deleting an account** needs a sign-in from the last 10 minutes.
- `EMAIL_PASSWORD_ENABLED="false"` leaves only GitHub and Google.

`next.config.ts` adds security headers; for example, other sites can't show DevStash in a
frame.

### Plans

`src/lib/plan.ts` holds the limits: 50 items and 3 collections on Free, and 50 MB of
images for everyone. Someone over a limit can still open, edit and delete everything.

### Image uploads

Images are in Neon Object Storage, in a private bucket (`src/lib/storage.ts`).

1. The browser makes a small version, and asks `startImageUpload()` for two links.
2. It sends both files straight to storage, under `pending/<user>/`.
3. `createItem()` copies them to `files/<user>/`, then checks the copies' type and
   size, and creates the item. The copies are checked, not the originals, because
   the upload links still work for a while. It also checks that the user has room.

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

### Not built yet

Uploads of files other than images, AI explanations of saved code, custom item types,
import, export and automated tests. `src/lib/mock-data.ts` is unused and kept for
reference.

---

## 9. Conventions

- Server components by default; `"use client"` only for interactivity.
- Queries live under `src/lib/db/`, one level deeper than the `src/lib/[utility].ts`
  convention, to keep them separate from general utilities.
- Every query and change is limited to the signed-in user's `userId`.
- Modules with secrets or database access import `server-only`.
- Explicit interfaces for view models; no `any`.
- Migrations are committed; `.env` and `src/generated/` are not.

See `context/coding-standards.md` for the full set.
