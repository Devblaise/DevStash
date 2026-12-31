# Items CRUD

## Overview

Let users create, view, edit and delete their own items. The "New Item" buttons, the cards and the sidebar's type links exist today but do nothing or lead to a 404.

## Requirements

### Create

- "New Item" in the sidebar and "New" in the top bar open the same dialog
- Type choices: Snippet, Prompt, Note, Command and Link. File and Image need uploads, so they are left out for now
- The fields depend on the type:

| Field | Shown for | Rules |
| --- | --- | --- |
| Title | All | Required, up to 200 characters |
| Description | All | Optional, up to 500 characters |
| Content | Snippet, Prompt, Note, Command | Required, up to 50,000 characters, whitespace kept as typed |
| Language | Snippet, Command | Optional, up to 30 characters, saved in lowercase |
| URL | Link | Required, `http` or `https` only |
| Tags | All | Optional, comma-separated, up to 10 tags of 30 characters each |
| Collection | All | Optional, one of the user's existing collections |

- On success, close the dialog, show a toast and show the new item without a reload

### View

- Clicking a card opens a drawer on the right, based on `dashboard-ui-drawer.png`: type, language, title, description, full content, tags, collection and last update
- Links open in a new tab. File and Image items show the file name and size, as the card does
- Drawer actions: Edit, Copy (content or URL), Favorite, Pin and Delete
- `/items/[type]` (e.g. `/items/snippets`) lists all of the user's items of that type, most recently updated first, 24 per page with Previous and Next. An unknown type shows the 404 page

### Edit

- Edit turns the drawer into a form with the same fields and rules as Create
- The type cannot be changed after creation
- File and Image items can change their title, description, tags and collection only
- Cancelling or closing with unsaved changes asks for confirmation first

### Delete

- A confirmation dialog names the item and says it cannot be undone
- On success, close the drawer, show a toast and remove the item from the page

### Errors

| Case | Result |
| --- | --- |
| Invalid field | Message next to the field; the form keeps what was typed |
| Item no longer exists, or belongs to someone else | "This item no longer exists." The same message for both |
| Anything else | "Something went wrong. Please try again." |

## Security

- Every action gets the user from `getCurrentUserId()` and includes `userId` in the query's `where`. Never accept a user id from the client
- Validate again on the server with the same Zod schemas
- Check on the server that the type is one the user may create and that the collection belongs to them. The database's foreign keys do not check ownership
- Reject other URL schemes, such as `javascript:`, on the server too

## Files

1. `src/actions/items.ts` - Create, update, delete, favorite and pin, returning `{ success, data, error }`
2. `src/lib/validation/items.ts` - Zod schemas
3. `src/lib/db/items.ts` - Add the items-by-type query, and `collectionId` to `ItemWithMeta`
4. `src/app/(app)/items/[type]/page.tsx` and `loading.tsx`
5. `src/components/items/` - Create dialog, drawer, item form, delete dialog
6. `src/components/dashboard/item-card.tsx` - Open the drawer, by mouse and keyboard
7. `src/components/dashboard/app-sidebar.tsx` and `top-bar.tsx` - Open the create dialog
8. `src/proxy.ts` - Add `/items/:path*`

## Notes

- No migration is needed; the current schema covers all of this
- The drawer uses the item the page already loaded, so opening it needs no request
- Use the shadcn `sheet`, `dialog` and `alert-dialog` components already installed, and add `textarea` and `native-select` (the native picker works better on phones)
- Reuse `useAuthForm` and `FormField` where they fit
- Call `getCurrentUserId()` outside `try/catch`, because its redirect to `/sign-in` works by throwing
- Tags: trim, remove a leading `#`, lowercase and drop duplicates. Reuse the user's existing `Tag` rows. Save the item and its tags together, so a failure leaves neither
- Favorite and Pin must keep the old `updatedAt`. Prisma changes it on every update, which would move the item to the top of Recent Items
- Tags no longer used by any item stay in the database. Nothing shows them yet

## Testing

1. Create one item of each of the five types - each appears on the dashboard and its type page, and the counts go up
2. Submit empty, too-long and `javascript:` URL values - errors show next to the fields and nothing is saved
3. Edit every field, clear the optional ones, and add and remove tags - the changes survive a refresh
4. Favorite and pin an older item - the state survives a refresh and its place in Recent Items does not change
5. Delete an item - it is gone after a refresh, and cancelling keeps it
6. As a second user, call update, delete, favorite and pin with the first user's item id, and create with their collection id - all are refused
7. Open an item deleted in another tab and save it - shows "This item no longer exists."
8. Open every type link in the sidebar, an empty type, an unknown type and a second page
9. Check the dialog and drawer on mobile and with only the keyboard
10. `npm run lint` and `npm run build` pass

## Out of Scope

- File uploads, and creating File or Image items
- Creating, editing or viewing collections
- Search, filters, the list view, `/favorites` and `/recently-used`
- The free plan's 50-item limit
- Syntax highlighting, the Markdown editor and AI features
- Custom item types
