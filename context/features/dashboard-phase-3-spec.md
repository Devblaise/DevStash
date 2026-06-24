# Dashboard UI Phase 3 Spec

## Overview

This is phase 3 of 3 for the dashboard UI layout. Use the screenshot referenced below for how it should look. Use the data from the mock data file referenced below. Just import it directly for now until we implement a database.

## Requirements for phase 3

- **Main content area** to the right of the sidebar, with a header: page title ("All Items") and a summary line (e.g. "N items across M collections"), plus a display-only Filters button and a grid/list view toggle.
- **4 stats cards** at the top: number of items, collections, favorite items, and favorite collections (an addition — not in the screenshot).
- **Recent collections**: a horizontal row of collection cards, each with a colored icon, name, short description, and item-count badge.
- **Pinned items**: a section of item cards for pinned items.
- **Recent items (10)**: a responsive grid of item cards. Each card shows the type badge, favorite + pin indicators, title, description, a content preview (monospaced code block for snippets/commands), tags, and a footer with the collection name and last-updated time.

## References

- @context/screenshots/dashboard-ui-main.png
- @context/project-overview.md
- @src/lib/mock-data.ts
- @context/features/dashboard-phase-1-spec.md
- @context/features/dashboard-phase-2-spec.md
