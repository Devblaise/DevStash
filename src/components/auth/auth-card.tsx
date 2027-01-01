import Link from "next/link";
import { type ReactNode } from "react";

import { Brand } from "@/components/dashboard/brand";
import { StashPicture } from "@/components/home/stash-picture";

interface AuthCardProps {
  title: string;
  description: string;
  children: ReactNode;
}

// Shared frame for the signed-out pages: the form, and on wide screens a
// picture of the app. Inputs and buttons are taller than in the app, because
// they are all there is to do here.
export function AuthCard({ title, description, children }: AuthCardProps) {
  return (
    <div className="grid flex-1 lg:grid-cols-2">
      <main className="flex flex-col p-6 sm:p-8">
        <Link
          href="/"
          aria-label="DevStash home page"
          className="self-start rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Brand />
        </Link>
        <div className="m-auto flex w-full max-w-sm flex-col gap-6 py-10 **:data-[slot=button]:h-10 **:data-[slot=input]:h-10">
          <div className="flex flex-col gap-1.5">
            <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
            <p className="text-muted-foreground">{description}</p>
          </div>
          {children}
        </div>
      </main>
      <div
        aria-hidden="true"
        className="flex flex-col justify-center gap-10 border-l border-border bg-radial-[at_70%_60%] from-emerald-500/15 to-transparent to-70% p-12 max-lg:hidden xl:p-16"
      >
        <p className="max-w-lg text-4xl font-semibold tracking-tighter text-balance">
          Everything you&apos;d otherwise look for twice.
        </p>
        <div className="max-w-2xl">
          <StashPicture />
        </div>
      </div>
    </div>
  );
}
