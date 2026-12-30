import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient();

// Where a successful sign-in lands. The parameter makes the dashboard show the
// "Signed in" notification once.
export const SIGNED_IN_URL = "/dashboard?signedIn=1";
