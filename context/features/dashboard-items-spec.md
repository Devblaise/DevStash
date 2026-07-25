# Dashboard Items Spec

## Overview

Replace the dummy item data in the dashboard's main area (right side) with real data from the Neon database via Prisma, instead of `@src/lib/mock-data.ts`. Covers both the **Pinned Items** and **Recent Items** sections.

The design stays as it is today — this is a data swap, not a redesign.

## Requirements

- Create `src/lib/db/items.ts` holding the item data-fetching functions.
- Fetch items directly in the server component (no API route, no Server Action — this is a read).
- Keep the item card's icon and accent border derived from the item's `ItemType`.
- Keep everything the card shows today: type label, favourite/pin indicators, title, description, content preview, tags, and the collection name + relative time footer.
- Render **file-backed items** (`contentType: "file"`), which currently show an empty card body — see Notes.
- **Pinned Items**: render nothing at all (no heading) when there are none.
- Update the **Items** and **Favorite Items** stat cards, plus the header's item count, to come from the database.

## References

- `@context/features/dashboard-collections-spec.md` — the collections migration this mirrors
- `@src/lib/db/collections.ts` — established pattern for a query module
- `@src/lib/db/user.ts` — `getCurrentUserId()`, how queries are scoped until auth exists
- `@prisma/schema.prisma` — source of truth for fields and relations
- `@src/app/dashboard/page.tsx` — where items are currently rendered from mock data
- `@src/components/dashboard/item-card.tsx` — the card to feed real data
- `@context/screenshots/dashboard-ui-main.png` — layout/design is already built; use only if needed

## Notes

### File-backed items need a body (new work, not a swap)

`@src/components/dashboard/item-card.tsx` renders `url`, else `content`, else **nothing**. Items with `contentType: "file"` have neither — they carry `fileName`, `fileSize` and `fileUrl`. The seed contains 4 such items (2 File, 2 Image), so they would render as visibly empty cards.

- **Decided default**: show the file name and a human-readable size (e.g. `architecture-2026.png · 278 KB`) in place of the content preview.
- Do **not** render image thumbnails: the seeded `fileUrl`s point at a placeholder host (`files.devstash.dev`) that serves nothing, and no upload/storage feature exists yet.

### Query shape

- Fetch tags through the `ItemTag` join and flatten to names — the card expects a `string[]`, not join rows.
- Include `type` and `collection.name` in the same query; do not resolve them per item (N+1).
- **Recent Items**: the 10 most recent by `updatedAt` descending.
- **Pinned Items**: all pinned items, most recent first.

### Scope and constraints

- **Do NOT delete `@src/lib/mock-data.ts`.** The sidebar still imports `currentUser`, `itemTypes`, `collections` and `items` from it.
- **The sidebar stays on mock data.** Its "All Items" badge reads `items.length` (6) and will disagree with the real item count (26) once the main area is migrated — same known gap as the collections feature, resolved when the sidebar is migrated separately.
- After this change the dashboard page no longer needs mock items, item types, or the mock-collection lookup used for item footers.
- `@src/app/dashboard/page.tsx` is already an `async` server component and already marked `force-dynamic` — no change needed there.
