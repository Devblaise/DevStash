# Auth Phase 1 - Better Auth Setup + GitHub

## Overview

Set up Better Auth with the Prisma adapter and GitHub sign-in, protect the dashboard, and show each user their own data instead of the demo user's.

The auth tables and the `better-auth` package are already in place.

## Requirements

### Auth setup

- Configure Better Auth with the Prisma adapter and database sessions
- Store rate limits in the database (`rateLimit.storage: "database"`), because memory is not shared between serverless instances
- Let Prisma create ids (`advanced.database.generateId: false`), so they match the existing `cuid()` ids
- Expose `isPro` on the user through `additionalFields` with `input: false`, so nobody can set it at sign-up
- Add `nextCookies()` as the **last** plugin

### Real user data

- `getCurrentUser()` in `src/lib/db/user.ts` returns the signed-in user, checked with `auth.api.getSession`, and redirects to `/sign-in` when there is none
- Remove the hard-coded demo email. Every query already gets its user from this file, so this one change scopes all data
- Keep it wrapped in `cache()`

### Route protection

- `src/proxy.ts` sends visitors without a session cookie from `/dashboard/*` to `/sign-in`
- The proxy only checks that a cookie exists. The real check is in `getCurrentUser()`

### New users

- Add the 7 built-in item types through a migration (same ids as `prisma/seed-data.ts`, safe to re-run), so every database has them without the seed
- Show "No items yet" and "No collections yet" messages on an empty dashboard
- Add `src/app/dashboard/error.tsx` with a friendly message and a "Try again" button

### Temporary sign-in page

- Better Auth has no built-in pages, so add a minimal `/sign-in` with only a "Sign in with GitHub" button. Phase 3 designs it properly

## Files

1. `src/lib/auth.ts` - Server config
2. `src/lib/auth-client.ts` - `createAuthClient()` for client components
3. `src/app/api/auth/[...all]/route.ts` - `toNextJsHandler(auth)`
4. `src/proxy.ts` - Redirect visitors without a session cookie
5. `src/app/sign-in/page.tsx` - Temporary page
6. `src/app/dashboard/error.tsx`
7. `src/lib/db/user.ts` - Use the session

## Environment Variables

```
BETTER_AUTH_SECRET=      # at least 32 characters: openssl rand -base64 32
BETTER_AUTH_URL=http://localhost:3000
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
```

- Use a different secret for local and live, and never commit them
- Create **two** GitHub OAuth apps, because each has one callback URL:
  - Local: `http://localhost:3000/api/auth/callback/github`
  - Live: `https://<your-app>.vercel.app/api/auth/callback/github`
- Set all four for Production in Vercel, with `BETTER_AUTH_URL` as the live address

## Key Gotchas

Use Context7 to verify the newest config and conventions.

- Next.js 16 uses `proxy.ts`, not `middleware.ts`. It belongs in `src/`, next to `app/`
- Do not redirect signed-in users away from `/sign-in` in the proxy. An expired cookie would cause a redirect loop. Check the real session in the page instead
- Do not run Better Auth's CLI `generate` over `prisma/schema.prisma`. It adds `@@map` lines that rename existing tables. Compare its output by hand

## Testing

1. Signed out, go to `/dashboard` - redirects to `/sign-in`
2. Sign in with GitHub - returns to `/dashboard`
3. The new account sees an empty dashboard, **not** the demo user's items
4. Set a fake session cookie and open `/dashboard` - still redirects to `/sign-in`, with no loop
5. `npm run lint` and `npm run build` pass

## Out of Scope

- Email/password (Phase 2), designed pages and sign out (Phase 3)
- GitHub sign-in on Vercel preview deployments, whose addresses change each time

## References

- Next.js: https://www.better-auth.com/docs/integrations/next
- Prisma: https://www.better-auth.com/docs/adapters/prisma
- GitHub: https://www.better-auth.com/docs/authentication/github
