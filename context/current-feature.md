# Current Feature

**Dashboard UI — Phase 2** — Build the real, collapsible sidebar with navigation. Phase 2 of 3 for the dashboard UI. See `@context/features/dashboard-phase-2-spec.md`.

## Status

Completed

## Goals

- Collapsible sidebar (drawer icon to open/close on desktop)
- Always a drawer on mobile view
- Item types listed with links to `/items/TYPE` (e.g. `/items/snippets`)
- Favorite collections section
- Most recent collections section
- User avatar area at the bottom of the sidebar

## Notes

- Replaces the Phase 1 placeholder sidebar with a real one; uses shadcn `sidebar` (collapsible + mobile sheet + trigger) and `avatar`.
- Data is imported directly from `@src/lib/mock-data.ts` until the database exists.
- `/items/TYPE` routes don't exist yet (built in a later phase) — these are nav links for now.
- Use `@context/screenshots/dashboard-ui-main.png` as the visual reference (does not need to be exact).
- Related: `@context/features/dashboard-phase-1-spec.md`, `@context/features/dashboard-phase-3-spec.md`.

## History

<!-- Keep this updated. Earliest to latest -->

- **2026-06-16 — Initial setup**: Scaffolded the Next.js (React 19) + TypeScript project, configured Tailwind CSS v4, ESLint (flat config), and project tooling. Added context files (`project-overview.md`, `coding-standards.md`, `ai-interaction.md`, `current-feature.md`) and `CLAUDE.md`. Cleaned out default Create Next App boilerplate (removed starter SVGs, reset `page.tsx` and `globals.css`).
- **2026-06-16 — Dashboard UI Phase 1 (Completed)**: Initialized ShadCN UI (Tailwind v4, `components.json`, dark theme tokens) and added `button` + `input` components. Built the `/dashboard` route with a full-width header divided into a logo cell (DevStash brand, aligned over the sidebar), a display-only search input, and "New Item" + "Log in" buttons. Added placeholder `Sidebar` ("Sidebar") and main area ("Main"). Dark mode on by default via the `dark` class on `<html>`; updated app metadata to DevStash. Build and lint pass; verified `/dashboard` renders.
- **2026-06-16 — Dashboard UI Phase 2 (Completed)**: Replaced the placeholder sidebar with a real collapsible `AppSidebar` (shadcn `sidebar`/`sheet`/`avatar` — drawer toggle on desktop, sheet overlay on mobile). Sidebar (matching `dashboard-ui-main.png`): green brand mark, green "New Item" CTA, main nav (All Items with count, Favorites, Recently Used), Types section linking to `/items/TYPE`, a Collections section with item-count badges, an Upgrade-to-Pro card, and a user avatar area at the bottom. Fixed a dark-mode bug: a circular `--font-sans: var(--font-sans)` in `globals.css` was dropping the whole theme block, so colors fell back to browser defaults — pointed the font tokens at the Next font variables. Also fixed a lint error in shadcn's generated `use-mobile.ts`. Build and lint pass; verified rendering via headless screenshots.
- **2026-06-16 — Phase 2 polish (to match `dashboard-ui-main.png`)**: Header now shows a green "+ New" button and a user avatar (replacing the "Log in" button). Sidebar type icons are colored per `type.color` from mock data. Wrapped the Collections group in a shadcn `collapsible` (defaults open, chevron toggle). Disabled the Next.js dev indicator via `devIndicators: false` in `next.config.ts`. Build and lint pass; verified via headless screenshots. Note: type icons use an inline `style={{ color }}` for data-driven colors (a deliberate exception to the "no inline styles" standard, since colors come from data).