# Dashboard Collections Spec

## Overview

Replace the dummy collection data in the dashboard's main area (right side) with real data from the Neon database via Prisma, instead of `@src/lib/mock-data.ts`.

Collections only — do **not** render the items underneath yet. That comes in a later feature.

## Requirements

- Create `src/lib/db/collections.ts` holding the collection data-fetching functions.
- Fetch collections directly in the server component (no API route, no Server Action — this is a read).
- Derive each collection card's border color from the **most-used item type** in that collection (`ItemType.color`).
- Show small icons for every item type present in the collection.
- Item counts must come from Prisma's `_count` — there is no `itemCount` column in the schema.
- Update the collection-related stats display.
- Keep the current design; the screenshot is a reference, not a redesign.

## References

- `@context/screenshots/dashboard-ui-main.png` — layout/design is already built; use only if needed
- `@context/project-overview.md` — data model
- `@context/coding-standards.md` — file organization, data fetching, TypeScript rules
- `@prisma/schema.prisma` — source of truth for fields and relations
- `@src/lib/prisma.ts` — the Prisma client singleton to use
- `@src/app/dashboard/page.tsx` — where collections are currently rendered from mock data
- `@src/components/dashboard/collection-card.tsx` — the card to feed real data

## Notes

### Terminology (important)

The schema has two different "type" concepts — do not confuse them:

- `ItemType` — Snippet, Prompt, Note, Command, File, Image, URL. **Carries `color` and `icon`.** This is what the border color and the small icons come from.
- `Item.contentType` — only `"text" | "file"`. Has no color. **Not** what this spec means.

### Decided defaults

- **Tie-break** for most-used type: highest item count, then alphabetical by type name, so the color is stable between renders.
- **Empty collection** (no items): fall back to the default border color and render no type icons.

### Scope and constraints

- **No auth exists yet.** Queries must still be scoped to a user, so resolve the demo user by email (`demo@devstash.dev`) for now, in one place, so it is easy to swap for the real session once Auth.js lands.
- **The sidebar keeps using mock data** in this feature — it renders its own collection list with hardcoded `itemCount` badges. Expect the sidebar badges and the card counts to disagree until the sidebar is migrated separately.
- Only the **Collections** and **Favorite Collections** stat cards can be driven from the database here. The **Items** and **Favorite Items** cards still need item data, so leave them on mock data until the items feature.
- `src/lib/db/collections.ts` nests one level deeper than the `src/lib/[utility].ts` convention in `@context/coding-standards.md`. That is intentional — grouping query modules under `src/lib/db/` keeps them separate from general utilities.
- `@src/app/dashboard/page.tsx` must become an `async` server component to await the query.
- Do not delete `@src/lib/mock-data.ts` yet; the sidebar and item cards still depend on it.
