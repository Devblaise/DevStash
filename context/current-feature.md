# Current Feature

**Database — Prisma + Neon PostgreSQL** — Set up Prisma ORM (v7) against a serverless Neon Postgres database. See `@context/features/database-spec.md`.

## Status

Completed

## Goals

- Install and initialize **Prisma 7** (review the v7 upgrade guide first — it has breaking changes).
- Connect to **Neon PostgreSQL** (serverless), using a **development branch** in `DATABASE_URL`.
- Create the initial schema from the data models in `@context/project-overview.md` (User, Item, ItemType, Collection, Tag, ItemTag) — expected to evolve.
- Include the **NextAuth/Auth.js adapter models**: `Account`, `Session`, `VerificationToken`.
- Add appropriate **indexes** and **cascade deletes** (matching the project-overview schema).
- Add a Prisma client singleton (e.g. `@src/lib/prisma.ts`) for use in server components/actions.
- Create the **initial migration** with `prisma migrate dev` (do NOT `db push`).

## Notes

- **Prisma 7 has breaking changes** — read the upgrade guide (https://www.prisma.io/docs/orm/more/upgrade-guides/upgrading-versions/upgrading-to-prisma-7) and the Postgres quickstart (https://www.prisma.io/docs/getting-started/prisma-orm/quickstart/prisma-postgres) before implementing. Fetch latest docs (Prisma 7 is past the knowledge cutoff).
- **Migrations only**: we use a dev branch (in `DATABASE_URL`) and a separate production branch. ALWAYS create migrations; never push directly unless explicitly told to.
- Per coding standards: use `prisma migrate dev` for schema changes, run `prisma migrate status` before committing, and `prisma migrate deploy` on production deploys.
- This is schema/setup only — wiring the dashboard to real data (replacing `@src/lib/mock-data.ts`) and auth come in later features.
- Requires Neon connection credentials (`DATABASE_URL`) — will need these from the user / `.env`.
- Reference: `@context/features/database-spec.md`, `@context/project-overview.md`, `@context/coding-standards.md`.

## History

<!-- Keep this updated. Earliest to latest -->

- **2026-06-16 — Initial setup**: Scaffolded the Next.js (React 19) + TypeScript project, configured Tailwind CSS v4, ESLint (flat config), and project tooling. Added context files (`project-overview.md`, `coding-standards.md`, `ai-interaction.md`, `current-feature.md`) and `CLAUDE.md`. Cleaned out default Create Next App boilerplate (removed starter SVGs, reset `page.tsx` and `globals.css`).
- **2026-06-16 — Dashboard UI Phase 1 (Completed)**: Initialized ShadCN UI (Tailwind v4, `components.json`, dark theme tokens) and added `button` + `input` components. Built the `/dashboard` route with a full-width header divided into a logo cell (DevStash brand, aligned over the sidebar), a display-only search input, and "New Item" + "Log in" buttons. Added placeholder `Sidebar` ("Sidebar") and main area ("Main"). Dark mode on by default via the `dark` class on `<html>`; updated app metadata to DevStash. Build and lint pass; verified `/dashboard` renders.
- **2026-06-16 — Dashboard UI Phase 2 (Completed)**: Replaced the placeholder sidebar with a real collapsible `AppSidebar` (shadcn `sidebar`/`sheet`/`avatar` — drawer toggle on desktop, sheet overlay on mobile). Sidebar (matching `dashboard-ui-main.png`): green brand mark, green "New Item" CTA, main nav (All Items with count, Favorites, Recently Used), Types section linking to `/items/TYPE`, a Collections section with item-count badges, an Upgrade-to-Pro card, and a user avatar area at the bottom. Fixed a dark-mode bug: a circular `--font-sans: var(--font-sans)` in `globals.css` was dropping the whole theme block, so colors fell back to browser defaults — pointed the font tokens at the Next font variables. Also fixed a lint error in shadcn's generated `use-mobile.ts`. Build and lint pass; verified rendering via headless screenshots.
- **2026-06-16 — Phase 2 polish (to match `dashboard-ui-main.png`)**: Header now shows a green "+ New" button and a user avatar (replacing the "Log in" button). Sidebar type icons are colored per `type.color` from mock data. Wrapped the Collections group in a shadcn `collapsible` (defaults open, chevron toggle). Disabled the Next.js dev indicator via `devIndicators: false` in `next.config.ts`. Build and lint pass; verified via headless screenshots. Note: type icons use an inline `style={{ color }}` for data-driven colors (a deliberate exception to the "no inline styles" standard, since colors come from data).
- **2026-06-16 — Dashboard UI Phase 3 (Completed)**: Built the `/dashboard` main content area (added shadcn `card` + `badge`). Header with a "Workspace › All Items" breadcrumb, title + "N items across M collections" summary, and display-only Filters + grid/list toggle. Below: 4 stat cards (items, collections, favorite items, favorite collections), a Recent Collections grid (all collections via `CollectionCard`), a Pinned Items grid, and a Recent Items grid (top 10 by `updatedAt`). `ItemCard` shows a type badge, favorite/pin icons, title, description, content/code preview, tag pills, and a collection + relative-time footer, with a thin type-colored left border. Added a shared `TypeIcon` (and refactored `AppSidebar` to use it) plus a `formatRelativeTime` util. Build and lint pass; verified via headless screenshots.
- **2026-06-24 — Database: Prisma 7 + Neon PostgreSQL (Completed)**: Installed Prisma 7 (`prisma`, `@prisma/client`, `@prisma/adapter-pg`, `pg`, `dotenv`, `tsx`). v7 setup: `prisma-client` generator outputting to `src/generated/prisma` (gitignored), `prisma.config.ts` (loads `.env` via dotenv; CLI/migrations use `DIRECT_URL`, app runtime uses pooled `DATABASE_URL`). Wrote the full schema (User, Item, ItemType, Collection, Tag, ItemTag + Auth.js Account/Session/VerificationToken) with indexes and cascade/SetNull deletes. Added a `PrismaPg`-adapter client singleton at `src/lib/prisma.ts`, a `postinstall: prisma generate`, and `db:*` scripts; ESLint ignores `src/generated/**`. Created and applied the initial migration (`init`) against the Neon dev branch (direct connection), then seeded the demo dataset via `prisma/seed.ts` (reuses `mock-data.ts`; idempotent upserts) — verified 1 user, 7 item types, 6 collections, 12 tags, 6 items. Migrations in sync; build and lint pass.