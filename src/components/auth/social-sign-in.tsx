import { SocialSignInButton } from "@/components/auth/social-sign-in-button";
import { isGoogleEnabled } from "@/lib/auth";

/** A button for each account people can sign in with instead of a password. */
export function SocialSignIn() {
  return (
    <div className="flex flex-col gap-3">
      <SocialSignInButton provider="github" />
      {isGoogleEnabled ? <SocialSignInButton provider="google" /> : null}
    </div>
  );
}
