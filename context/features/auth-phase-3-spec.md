# Auth Phase 3 - Sign In, Register and Sign Out UI

## Overview

Replace the temporary sign-in page with designed pages, add registration, and add a user menu with sign out.

## Requirements

### Sign In Page (`/sign-in`)

- Email and password fields
- "Sign in with GitHub" button
- Link to the register page
- Go to `/dashboard` on success

### Register Page (`/register`)

- Name, email, password and confirm password fields
- Link to the sign-in page
- On success, go to `/sign-in` with the message "Your account is ready. If you already had one, sign in with your existing password."

### Both pages

- Redirect to `/dashboard` when there is a valid session, checked in the page with `auth.api.getSession`
- Validate with Zod: email format, password of 8 to 128 characters, matching passwords
- Disable the button and show progress while submitting
- Labels on every field, errors linked to their field, and full keyboard use

### Error messages

| Case | Message |
| --- | --- |
| Wrong email or password | "Incorrect email or password." Never say which one |
| Too many attempts (429) | "Too many attempts. Wait a moment and try again." |
| GitHub email already has a password account | "You already have an account with this email. Sign in with your password." |
| Anything else | "Something went wrong. Please try again." |

### User Menu

- Clicking the user area at the bottom of the sidebar opens a menu with the name, email and "Sign out"
- The top bar avatar opens the same menu
- Sign out ends the session and goes to `/sign-in`

## Files

1. `src/app/sign-in/page.tsx` and `src/app/register/page.tsx` - Server components that check the session
2. `src/components/auth/` - Sign-in form, register form, GitHub button, user menu
3. `src/lib/validation/auth.ts` - Zod schemas
4. `src/components/dashboard/app-sidebar.tsx` and `top-bar.tsx` - Use the user menu

## Notes

- Install `zod` directly, and add the shadcn/ui `label` and `dropdown-menu` components
- The forms call `authClient`, not Server Actions. This is a deliberate exception to the coding standards, because Better Auth's rate limits only apply to its own endpoints. Better Auth validates on the server too
- Send GitHub errors to `/sign-in` with `errorCallbackURL`, and read the error code from the URL
- Reuse `getInitials` (`src/lib/format.ts`) and the existing `avatar` component. Both already handle GitHub images and initials
- Only follow redirects to paths inside the app
- Only the menu and forms need `"use client"`

## Testing

1. Register - goes to `/sign-in` with the message, then sign in works
2. Try each error in the table
3. Sign in with GitHub - the GitHub image shows in the sidebar and top bar
4. Sign in with a password - initials show instead
5. Sign out from both menus - goes to `/sign-in`, and `/dashboard` is no longer reachable, including with the Back button and a refresh
6. While signed in, open `/sign-in` and `/register` - both go to `/dashboard`
7. Check both pages on mobile and with only the keyboard
8. `npm run lint` and `npm run build` pass

## Out of Scope

- A `/profile` page. Add a "Profile" menu item when that page exists
- Email verification and password reset

## References

- Client: https://www.better-auth.com/docs/concepts/client
- Sessions: https://www.better-auth.com/docs/concepts/session-management
