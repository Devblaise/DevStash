# Current Feature

**Dashboard UI — Phase 1** — Scaffold the dashboard layout and shell. Phase 1 of 3 for the dashboard UI. See `@context/features/dashboard-phase-1-spec.md`.

## Status

Completed

## Goals

- Initialize ShadCN UI and install the components needed for the dashboard
- Add a `/dashboard` route
- Build the main dashboard layout and any global styles
- Dark mode by default
- Top bar with search and a "New Item" button (display only — no functionality yet)
- Placeholder sidebar and main area: just an `h2` reading "Sidebar" and "Main" for now

## Notes

- This is layout/scaffolding only — wiring up data and interactivity comes in phases 2 and 3.
- Use `@context/screenshots/dashboard-ui-main.png` as the visual reference (does not need to be exact).
- Mock data lives in `@src/lib/mock-data.ts`.
- Related: `@context/features/dashboard-phase-2-spec.md`, `@context/features/dashboard-phase-3-spec.md`.

## History

<!-- Keep this updated. Earliest to latest -->

- **2026-06-16 — Initial setup**: Scaffolded the Next.js (React 19) + TypeScript project, configured Tailwind CSS v4, ESLint (flat config), and project tooling. Added context files (`project-overview.md`, `coding-standards.md`, `ai-interaction.md`, `current-feature.md`) and `CLAUDE.md`. Cleaned out default Create Next App boilerplate (removed starter SVGs, reset `page.tsx` and `globals.css`).
- **2026-06-16 — Dashboard UI Phase 1 (Completed)**: Initialized ShadCN UI (Tailwind v4, `components.json`, dark theme tokens) and added `button` + `input` components. Built the `/dashboard` route with a full-width header divided into a logo cell (DevStash brand, aligned over the sidebar), a display-only search input, and "New Item" + "Log in" buttons. Added placeholder `Sidebar` ("Sidebar") and main area ("Main"). Dark mode on by default via the `dark` class on `<html>`; updated app metadata to DevStash. Build and lint pass; verified `/dashboard` renders.