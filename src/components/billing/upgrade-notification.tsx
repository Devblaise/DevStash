"use client";

import { useEffect } from "react";
import { toast } from "sonner";

interface UpgradeNotificationProps {
  isPro: boolean;
}

/** Shown after paying. Some payment methods take a while to confirm. */
export function UpgradeNotification({ isPro }: UpgradeNotificationProps) {
  useEffect(() => {
    // The fixed id stops React's double effects in development showing it twice.
    const id = "upgraded";
    if (isPro) {
      toast.success("You're on Pro", {
        id,
        description: "Your items and collections are now unlimited.",
      });
    } else {
      toast.info("Your payment is being confirmed", {
        id,
        description: "Pro starts as soon as it is. Refresh to check.",
      });
    }
    // Drops the parameter so a refresh doesn't show the notification again.
    window.history.replaceState(null, "", "/profile");
  }, [isPro]);

  return null;
}
