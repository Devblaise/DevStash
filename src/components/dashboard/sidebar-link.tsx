"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { SidebarMenuButton } from "@/components/ui/sidebar";

interface SidebarLinkProps {
  href: string;
  children: ReactNode;
}

/** A sidebar link that stands out while its page is open. */
export function SidebarLink({ href, children }: SidebarLinkProps) {
  const isCurrent = usePathname() === href;
  return (
    <SidebarMenuButton
      isActive={isCurrent}
      render={<Link href={href} aria-current={isCurrent ? "page" : undefined} />}
    >
      {children}
    </SidebarMenuButton>
  );
}
