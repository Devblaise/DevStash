# Collections CRUD

## Overview

Let users create, view, edit and delete their own collections. Items can already be put in a collection, but there is no way to make one, and the links to `/collections/[id]` lead to a 404.

## Requirements

### Create

- "New Collection" in the top bar opens a dialog. It replaces "New", which did the same as "New Item" in the sidebar
- A "+" button beside the sidebar's "Collections" heading opens the same dialog, as in `dashboard-ui-main.png`
- The dashboard's "No collections yet" message gets a "New collection" button that opens the same dialog

| Field | Rules |
| --- | --- |
| Name | Required, up to 100 characters, unique among the user's collections |
| Description | Optional, up to 500 characters |

- On success, close the dialog, show a toast and show the new collection in the sidebar, on the dashboard and in the item form without a reload

### View

- `/collections/[id]` shows the name, description, item count and the collection's items, most recently updated first, 24 per page with Previous and Next
- Clicking an item opens the existing item drawer
- An empty collection shows "No items in this collection yet"
- "New Item" opens the item dialog with this collection already chosen. The user can still change it
- An unknown id and someone else's collection both show the 404 page

### Edit, favorite and delete

- The collection page has Edit, Favorite and Delete actions
- Edit opens the create dialog with the current values. Closing it with unsaved changes asks for confirmation first
- Deleting asks for confirmation, naming the collection and saying that its items are kept
- **Deleting a collection never deletes its items.** They stay in the user's account with no collection
- After deleting, go to `/dashboard` and show a toast

### Errors

| Case | Result |
| --- | --- |
| Invalid field | Message next to the field; the form keeps what was typed |
| Name already used | "You already have a collection with this name." |
| Collection no longer exists, or belongs to someone else | "This collection no longer exists." The same message for both |
| Anything else | "Something went wrong. Please try again." |

## Security

- Every action gets the user from `getCurrentUserId()` and includes `userId` in the query's `where`. Never accept a user id from the client
- Validate again on the server with the same Zod schema
- The items on the collection page are filtered by `userId` as well as by collection

## Files

1. `src/actions/collections.ts` - Create, update, delete and favorite, returning `{ success, data, error }`
2. `src/lib/validation/collections.ts` - Zod schema
3. `src/lib/db/collections.ts` - Add a query for one collection
4. `src/lib/db/items.ts` - Share the paging in `getItemsByType()` with a by-collection query
5. `src/app/(app)/collections/[id]/page.tsx` and `loading.tsx`
6. `src/components/collections/` - Collection dialog, form, actions and delete dialog
7. `src/components/dashboard/app-sidebar.tsx`, `top-bar.tsx` and `src/app/(app)/dashboard/page.tsx` - Open the create dialog
8. `src/components/items/new-item-dialog.tsx` and `item-form.tsx` - Start with the open collection chosen
9. `src/proxy.ts` - Add `/collections/:path*`

## Notes

- No migration is needed. The database already keeps items when their collection is deleted (`onDelete: SetNull`) and refuses duplicate names (`@@unique([userId, name])`)
- Let the database catch duplicate names (Prisma error `P2002`). Checking first would miss two requests sent at once. "React" and "react" count as different names
- Share two things with items instead of copying them: `runForUser()` from `src/actions/items.ts`, and the Previous/Next links from `/items/[type]`
- Reuse `useAuthForm`, `FormField`, `useDiscardGuard` and `DiscardChangesDialog`
- Favorite must keep the old `updatedAt`, or the collection would move to the top of Recent Collections
- After a delete, don't refresh the collection page before leaving it, because it would briefly show the 404 page
- "New Item" lives in the layout, so it reads the open collection's id from the URL. An id that isn't one of the user's collections means "No collection"
- The sidebar's "Collections" heading is itself a button that folds the list, so "+" must sit beside it, not inside it

## Testing

1. Create a collection - it appears in the sidebar, on the dashboard and in the item form
2. Submit an empty name, a name that is too long and a name already in use - errors show and nothing is saved
3. Edit the name, and clear the description - the changes survive a refresh
4. Favorite an older collection - the state survives a refresh and its place in Recent Collections does not change
5. Delete a collection with items - the items still exist with no collection, and the 404 page never shows
6. Edit, unpin and delete an item from the collection page, and move one to another collection - the page updates
7. Click "New Item" on a collection page - the collection is already chosen, closing the untouched form asks nothing, and the new item appears on the page. On other pages nothing is chosen
8. Open an empty collection, an unknown id and a second page of items
9. As a second user, open the first user's collection and call update, delete and favorite with its id - all are refused
10. Save a collection deleted in another tab - shows "This collection no longer exists."
11. Check the dialog and page on mobile and with only the keyboard
12. `npm run lint` and `npm run build` pass

## Out of Scope

- The free plan's 3-collection limit, left out for the same reason as the item limit: users can't upgrade yet
- Adding or moving several items at once, and putting an item in more than one collection
- A `/collections` page listing all collections; the sidebar already does
- Creating a collection from inside the item form
- Search, filters, sorting and `/favorites`
- Sharing collections
