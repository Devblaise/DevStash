# Search

## Overview

Let users find their items by typing in the top bar. The search box is on every signed-in page today, but it is disabled.

## Requirements

### Search box

- Pressing Enter opens `/search?q=...`. An empty search does nothing
- `⌘K`, or `Ctrl+K` on Windows and Linux, moves the cursor to the box and selects its text. The box shows the shortcut, as in `dashboard-ui-main.png`, except on phones
- The shortcut does nothing while a dialog or the item drawer is open
- On `/search` the box shows the current search, also after a refresh or the Back button. On other pages it is empty

### What matches

- The search is split into words at spaces. An item matches when **every** word is found in at least one of these:

| Field | How a word matches |
| --- | --- |
| Title, description, content, URL, file name, language | Anywhere in the text, so `debounce` finds `useDebounce` |
| Tags | Anywhere in the tag. A leading `#` is ignored, so `#react` works |
| Type | The whole type name, singular or plural, so `snippet` and `snippets` both find every snippet |

- The words can be in different fields: `react snippet` finds snippets tagged `react`
- Upper and lower case are treated the same
- A search is at most 100 characters. The box stops there, and a longer one in the URL is cut

### Results page

- `/search` shows the search text, the number of results and the matching items as cards, most recently updated first, 24 per page with Previous and Next
- Clicking a card opens the existing item drawer. Editing or deleting an item there updates the results
- A skeleton shows while results load, also when searching again from the results page

| Case | Result |
| --- | --- |
| Nothing matches | `No items match "..."` |
| No search text in the URL | "Type in the search box to find your items" |
| Page number past the end | The last page, as on the other lists |

## Security

- The query gets the user from `getCurrentUserId()` and always includes `userId` in its `where`, outside the search's `OR` conditions
- Search text reaches the database only through Prisma's query builder, never through raw SQL built from strings

## Files

1. `src/lib/validation/search.ts` - Clean up `?q=` and split it into words
2. `src/lib/db/items.ts` - Let `getItemPage()` accept search conditions as its filter, and build those conditions
3. `src/app/(app)/search/page.tsx` - Results page and its loading skeleton
4. `src/components/dashboard/search-form.tsx` - Search box and shortcut, as a client component
5. `src/components/dashboard/top-bar.tsx` - Use the search form
6. `src/components/items/page-links.tsx` - Keep `q` in the Previous and Next links
7. `src/proxy.ts` - Add `/search/:path*`

## Notes

- No migration or new package is needed
- Use Prisma's `contains` with `mode: "insensitive"`, not Postgres full-text search. Full-text search compares whole words, so `debounce` would not find `useDebounce`
- Prisma does not escape `%`, `_` and `\` in `contains`. Unescaped, a search for `_` returns every item. Put a `\` before each one
- Remove null characters (`%00` in a URL), because Postgres rejects them and the page would show an error
- A word that is only `#` must skip the tag check. With the `#` removed it is empty and would match every tag
- A `?q=` given more than once counts as no search text
- The layout can't read the URL's search text, so the box reads it with `useSearchParams`
- `loading.tsx` may not show again when only `?q=` changes. Wrap the results in `<Suspense>` with a key made from the search and page instead
- This reads through all of the user's own items on each search. If that becomes slow, add a `pg_trgm` index, which keeps the same matching

## Testing

1. Search for a word found only in the title, then only in the description, content, URL, file name, language and a tag - each finds the item
2. Search `debounce`, `DEBOUNCE`, `#react`, `snippet`, `snippets` and `react snippet` - the results follow the table above
3. Search `_`, `%`, `\`, `#` and `'` - only items that contain the character appear
4. Open `/search`, `/search?q=`, `/search?q=%00`, `/search?q=a&q=b` and a search over 100 characters - no error page
5. Open a second page of results - Previous and Next keep the search
6. Search twice, then press Back - the box and the results both return to the first search
7. Edit an item in the drawer so it no longer matches, and delete another - both leave the results
8. As a second user, search for the first user's item titles - nothing is found
9. Open `/search?q=react` signed out - redirects to `/sign-in`
10. Try `⌘K` and `Ctrl+K` on a page, in an open dialog and in the drawer
11. Check the box and results on mobile and with only the keyboard
12. `npm run lint` and `npm run build` pass

## Out of Scope

- Results while typing, and a command palette
- Finding collections, or items by their collection's name
- Sorting by relevance, highlighting matches and allowing typing mistakes
- The dashboard's Filters button, the list view, `/favorites` and `/recently-used`
- Searching inside uploaded files
- Saved and recent searches
- AI search
