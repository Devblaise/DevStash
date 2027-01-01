export const GENERIC_AUTH_ERROR = "Something went wrong. Please try again.";

export const INVALID_RESET_LINK_ERROR =
  "This reset link has expired or was already used.";

interface AuthError {
  status: number;
  code?: string;
}

/** Message for an error returned by `authClient`. */
export function getAuthErrorMessage({ status, code }: AuthError): string {
  if (code === "TOO_MANY_SIGN_IN_ATTEMPTS") {
    return "Too many attempts for this email. Try again in 15 minutes, or reset your password.";
  }
  if (status === 429) {
    return "Too many attempts. Wait a moment and try again.";
  }
  // Never say which of the two was wrong.
  if (code === "INVALID_EMAIL_OR_PASSWORD") {
    return "Incorrect email or password.";
  }
  // Only when changing a password: signing in has its own code above.
  if (code === "INVALID_PASSWORD") return "Your current password is incorrect.";
  // Deleting an account needs a recent sign-in.
  if (code === "SESSION_EXPIRED") {
    return "For your security, sign out and back in, then try again within 10 minutes.";
  }
  if (code === "SUBSCRIPTION_NOT_CANCELED") {
    return "We couldn't cancel your Pro plan, so your account was not deleted. Please try again.";
  }
  if (code === "INVALID_TOKEN") return INVALID_RESET_LINK_ERROR;
  return GENERIC_AUTH_ERROR;
}

/** Message for the `?error=` code Better Auth adds after a failed GitHub or Google sign-in. */
export function getOAuthErrorMessage(code: string): string {
  if (code === "account_not_linked") {
    return "You already have an account with this email. Sign in the way you did before.";
  }
  return GENERIC_AUTH_ERROR;
}
