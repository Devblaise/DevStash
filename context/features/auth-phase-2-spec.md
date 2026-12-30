# Auth Phase 2 - Email and Password

## Overview

Turn on Better Auth's email and password sign-in. It already provides the sign-up and sign-in endpoints, password hashing and duplicate checks, so no custom registration route is needed.

## Requirements

- Enable `emailAndPassword` in `src/lib/auth.ts`
- Set `autoSignIn: false`. New users sign in after registering, and sign-up answers the same way for new and existing emails, so nobody can use it to find out who has an account
- Return only `{ "success": true }` from sign-up, through an `after` hook. Better Auth's made-up user for an existing email has a different id format from Prisma's, which would give it away
- Keep the default password length (8 to 128 characters) and the default `scrypt` hashing
- Keep the default sign-in and sign-up limit: 3 attempts per 10 seconds
- Keep account linking at its defaults. Do **not** add GitHub to `trustedProviders` or turn off `requireLocalEmailVerified`

## Notes

### Passwords

Passwords are stored on `Account` (`providerId: "credential"`), not on `User`. The seed already creates the demo account this way.

### Same email with GitHub and a password

Until emails are verified, someone could register with an address that isn't theirs. Better Auth therefore refuses to link GitHub to an unverified password account and returns an error. Phase 3 shows a clear message for it.

### Rate limiting

Limits apply to requests to `/api/auth/*`, not to `auth.api.*` calls made on the server. Forms must use `authClient`, or password guessing is not slowed down.

## Testing

Rate limiting is off in development, so test it with a production build (`npm run build && npm run start`).

1. Register:

```bash
curl -i -X POST http://localhost:3000/api/auth/sign-up/email \
  -H "Content-Type: application/json" \
  -H "Origin: http://localhost:3000" \
  -d '{"name":"Test","email":"test@example.com","password":"password123"}'
```

2. Run it again - identical response, and still only one user in the database
3. Register with a 7-character password - rejected
4. Register with `"isPro": true` added - the stored user still has `isPro: false`
5. Sign in through `/api/auth/sign-in/email` as `demo@devstash.dev` - succeeds. A wrong password fails with 401
6. Four quick sign-in attempts - the fourth returns 429
7. GitHub sign-in still works
8. Delete the test user afterwards

## Before Going Live

The demo password is public. Remove the demo user from the live database, or give it a private password, before this phase is deployed.

## Out of Scope

Email verification and password reset. Both need an email provider, so they belong in a later phase.

## References

- Email and password: https://www.better-auth.com/docs/authentication/email-password
- Rate limits: https://www.better-auth.com/docs/concepts/rate-limit
- Account linking: https://www.better-auth.com/docs/concepts/users-accounts
