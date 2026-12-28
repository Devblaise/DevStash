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

**Key decision:** reads happen in server components. There are no API routes and no
Server Actions yet, because nothing mutates data. `context/coding-standards.md`
reserves API routes for webhooks, uploads and third-party integrations.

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
├── src/
│   ├── app/
│   │   ├── layout.tsx         # root layout, dark mode, fonts, metadata
│   │   ├── page.tsx           # placeholder landing page
│   │   └── dashboard/
│   │       ├── layout.tsx     # sidebar + header shell
│   │       └── page.tsx       # the dashboard (async server component)
│   ├── components/
│   │   ├── dashboard/         # feature components
│   │   └── ui/                # shadcn/ui primitives
│   ├── hooks/
│   ├── lib/
│   │   ├── db/                # query modules — the only place Prisma is used
│   │   ├── prisma.ts          # Prisma client singleton
│   │   ├── format.ts          # display helpers
│   │   └── mock-data.ts       # legacy UI scaffolding (sidebar only)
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
  User       ||--o{ Account    : "auth.js"
  User       ||--o{ Session    : "auth.js"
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
  Collections --> User["db/user.ts<br/>getCurrentUserId()"]
  Items --> User
  Collections --> Client["lib/prisma.ts"]
  Items --> Client
  User --> Client
  Client --> Neon[("Neon")]
```

| Module | Exports |
| --- | --- |
| `db/user.ts` | `getCurrentUserId()` |
| `db/collections.ts` | `getCollections()` |
| `db/items.ts` | `getPinnedItems()`, `getRecentItems(limit = 10)`, `getItemStats()` |

### Scoping without authentication

There is no auth yet, but every query still needs an owner. `getCurrentUserId()`
resolves the seeded demo user by email and is the **single place** to swap for a
real session once Auth.js lands.

> **Known inefficiency:** each query function calls `getCurrentUserId()`
> independently, so one dashboard request issues four identical `user.findUnique`
> lookups. Harmless at this size; wrapping it in React's `cache()` would dedupe
> them per request. Worth doing when auth replaces the email lookup.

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

- `/dashboard` is marked **`export const dynamic = "force-dynamic"`**. Without it,
  Next prerenders the route at build time and the data is frozen into the build
  output. Any future page reading per-user data needs the same treatment (or a
  session read, which makes it dynamic implicitly). Check the build output: `ƒ`
  means dynamic, `○` means static.
- The four dashboard queries run concurrently in a single `Promise.all`.
- Client components are the exception, not the rule — only the sidebar and the
  collapsible group need `"use client"` (they use hooks and browser APIs).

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
  Root["app/layout.tsx<br/>dark, fonts, metadata"] --> DL["dashboard/layout.tsx"]
  DL --> SB["AppSidebar (client)"]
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

The dashboard's **main area** reads from the database. The **sidebar** does not yet.

```mermaid
flowchart LR
  subgraph Real["From Neon via Prisma"]
    A["Stat cards ×4"]
    B["Recent Collections"]
    C["Pinned + Recent Items"]
    D["Header counts"]
  end
  subgraph Mock["From src/lib/mock-data.ts"]
    E["Sidebar nav badge"]
    F["Sidebar type list"]
    G["Sidebar collection badges"]
    H["Sidebar user card"]
  end
```

The visible consequence: the sidebar's "All Items" badge reads **6** while the main
area correctly reports **36**, and its collection badges (8, 12, 5, 7, 9, 4)
disagree with the real counts (6, 3, 5, 4, 4, 7, 5).

`src/lib/mock-data.ts` cannot be deleted until the sidebar is migrated — it still
supplies `currentUser`, `itemTypes`, `collections` and `items`.

Also not built yet: authentication, mutations (create/edit/delete), search, file
uploads, AI features and billing.

---

## 9. Conventions

- Server components by default; `"use client"` only for interactivity.
- Query modules under `src/lib/db/` are the only consumers of Prisma. This nests one
  level deeper than the `src/lib/[utility].ts` convention, intentionally, to keep
  queries separate from general utilities.
- Explicit interfaces for view models; no `any`.
- Migrations are committed; `.env` and `src/generated/` are not.

See `context/coding-standards.md` for the full set.
