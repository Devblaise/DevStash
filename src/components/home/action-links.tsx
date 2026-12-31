import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ActionLinkProps {
  className?: string;
}

export function GetStartedLink({ className }: ActionLinkProps) {
  return (
    <Link
      href="/register"
      className={cn(
        buttonVariants(),
        "group h-11 bg-emerald-500 px-5 text-base text-neutral-950 hover:bg-emerald-400",
        className,
      )}
    >
      Get started
      <ArrowRight className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
    </Link>
  );
}

export function SignInLink({ className }: ActionLinkProps) {
  return (
    <Link
      href="/sign-in"
      className={cn(
        buttonVariants({ variant: "outline" }),
        "h-11 px-5 text-base",
        className,
      )}
    >
      Sign in
    </Link>
  );
}
