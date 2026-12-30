"use client";

import { LogOut } from "lucide-react";
import { useState } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarMenuButton } from "@/components/ui/sidebar";
import { authClient } from "@/lib/auth-client";
import { GENERIC_AUTH_ERROR } from "@/lib/auth-errors";
import { getInitials } from "@/lib/format";

interface UserMenuProps {
  name: string;
  email: string;
  image: string | null;
  // "sidebar" shows the name and email beside the avatar.
  variant: "sidebar" | "avatar";
}

async function signOut(): Promise<boolean> {
  const { error } = await authClient.signOut();
  return !error;
}

export function UserMenu({ name, email, image, variant }: UserMenuProps) {
  const [isPending, setIsPending] = useState(false);
  const [hasError, setHasError] = useState(false);

  async function handleSignOut() {
    setIsPending(true);
    setHasError(false);
    if (await signOut().catch(() => false)) {
      // A full page load, so no cached dashboard page stays behind.
      window.location.replace("/sign-in");
      return;
    }
    setHasError(true);
    setIsPending(false);
  }

  const avatar = (
    <Avatar className="size-8">
      {image ? <AvatarImage src={image} alt="" /> : null}
      <AvatarFallback>{getInitials(name)}</AvatarFallback>
    </Avatar>
  );

  return (
    <DropdownMenu>
      {variant === "sidebar" ? (
        <DropdownMenuTrigger render={<SidebarMenuButton size="lg" />}>
          {avatar}
          <span className="flex min-w-0 flex-col text-left leading-tight">
            <span className="truncate text-sm font-medium">{name}</span>
            <span className="truncate text-xs text-muted-foreground">
              {email}
            </span>
          </span>
        </DropdownMenuTrigger>
      ) : (
        <DropdownMenuTrigger
          aria-label="User menu"
          className="cursor-pointer rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {avatar}
        </DropdownMenuTrigger>
      )}
      <DropdownMenuContent
        side={variant === "sidebar" ? "top" : "bottom"}
        align={variant === "sidebar" ? "start" : "end"}
        className="min-w-56"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex flex-col gap-0.5">
            <span className="truncate text-sm text-foreground">{name}</span>
            <span className="truncate font-normal">{email}</span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            closeOnClick={false}
            disabled={isPending}
            onClick={handleSignOut}
          >
            <LogOut />
            {isPending ? "Signing out…" : "Sign out"}
          </DropdownMenuItem>
        </DropdownMenuGroup>
        {hasError ? (
          <p role="alert" className="px-1.5 py-1 text-xs text-destructive">
            {GENERIC_AUTH_ERROR}
          </p>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
