# Current Feature

**Dashboard UI — Phase 3** — Build the main content area on the right. Phase 3 of 3 for the dashboard UI. See `@context/features/dashboard-phase-3-spec.md`.

## Status

Completed

## Goals

Based on `@context/screenshots/dashboard-ui-main.png`, the main content area (right of the sidebar) should include:

- **Header**: page title ("All Items") with a summary line (e.g. "N items across M collections"), plus a display-only Filters button and a grid/list view toggle.
- **4 stats cards** at the top: total items, total collections, favorite items, favorite collections (an addition — not in the screenshot).
- **Recent collections**: a horizontal row of collection cards, each with a colored icon, name, short description, and item-count badge.
- **Pinned items**: a section of item cards for pinned items.
- **Recent items (10)**: a responsive grid of item cards. Each card shows the type badge, favorite + pin indicators, title, description, a content preview (monospaced code block for snippets/commands), tags, and a footer with the collection name and last-updated time.

## Notes

- Builds the `/dashboard` main content (the area currently showing the "Main" placeholder).
- Data is imported directly from `@src/lib/mock-data.ts` until the database exists.
- Use `@context/screenshots/dashboard-ui-main.png` as the visual reference (does not need to be exact); the 4 stats cards are not in the screenshot.
- Related: `@context/features/dashboard-phase-1-spec.md`, `@context/features/dashboard-phase-2-spec.md`.

## History

<!-- Keep this updated. Earliest to latest -->

- **2026-06-16 — Initial setup**: Scaffolded the Next.js (React 19) + TypeScript project, configured Tailwind CSS v4, ESLint (flat config), and project tooling. Added context files (`project-overview.md`, `coding-standards.md`, `ai-interaction.md`, `current-feature.md`) and `CLAUDE.md`. Cleaned out default Create Next App boilerplate (removed starter SVGs, reset `page.tsx` and `globals.css`).
- **2026-06-16 — Dashboard UI Phase 1 (Completed)**: Initialized ShadCN UI (Tailwind v4, `components.json`, dark theme tokens) and added `button` + `input` components. Built the `/dashboard` route with a full-width header divided into a logo cell (DevStash brand, aligned over the sidebar), a display-only search input, and "New Item" + "Log in" buttons. Added placeholder `Sidebar` ("Sidebar") and main area ("Main"). Dark mode on by default via the `dark` class on `<html>`; updated app metadata to DevStash. Build and lint pass; verified `/dashboard` renders.
- **2026-06-16 — Dashboard UI Phase 2 (Completed)**: Replaced the placeholder sidebar with a real collapsible `AppSidebar` (shadcn `sidebar`/`sheet`/`avatar` — drawer toggle on desktop, sheet overlay on mobile). Sidebar (matching `dashboard-ui-main.png`): green brand mark, green "New Item" CTA, main nav (All Items with count, Favorites, Recently Used), Types section linking to `/items/TYPE`, a Collections section with item-count badges, an Upgrade-to-Pro card, and a user avatar area at the bottom. Fixed a dark-mode bug: a circular `--font-sans: var(--font-sans)` in `globals.css` was dropping the whole theme block, so colors fell back to browser defaults — pointed the font tokens at the Next font variables. Also fixed a lint error in shadcn's generated `use-mobile.ts`. Build and lint pass; verified rendering via headless screenshots.
- **2026-06-16 — Phase 2 polish (to match `dashboard-ui-main.png`)**: Header now shows a green "+ New" button and a user avatar (replacing the "Log in" button). Sidebar type icons are colored per `type.color` from mock data. Wrapped the Collections group in a shadcn `collapsible` (defaults open, chevron toggle). Disabled the Next.js dev indicator via `devIndicators: false` in `next.config.ts`. Build and lint pass; verified via headless screenshots. Note: type icons use an inline `style={{ color }}` for data-driven colors (a deliberate exception to the "no inline styles" standard, since colors come from data).
- **2026-06-16 — Dashboard UI Phase 3 (Completed)**: Built the `/dashboard` main content area (added shadcn `card` + `badge`). Header with a "Workspace › All Items" breadcrumb, title + "N items across M collections" summary, and display-only Filters + grid/list toggle. Below: 4 stat cards (items, collections, favorite items, favorite collections), a Recent Collections grid (all collections via `CollectionCard`), a Pinned Items grid, and a Recent Items grid (top 10 by `updatedAt`). `ItemCard` shows a type badge, favorite/pin icons, title, description, content/code preview, tag pills, and a collection + relative-time footer, with a thin type-colored left border. Added a shared `TypeIcon` (and refactored `AppSidebar` to use it) plus a `formatRelativeTime` util. Build and lint pass; verified via headless screenshots.