"use client";

import { useEffect } from "react";
import { toast } from "sonner";

interface SignInNotificationProps {
  email: string;
}

export function SignInNotification({ email }: SignInNotificationProps) {
  useEffect(() => {
    // The fixed id stops React's double effects in development showing it twice.
    toast.success("Signed in", {
      id: "signed-in",
      description: `You're signed in as ${email}.`,
    });
    // Drops the parameter so a refresh doesn't show the notification again.
    window.history.replaceState(null, "", "/dashboard");
  }, [email]);

  return null;
}
