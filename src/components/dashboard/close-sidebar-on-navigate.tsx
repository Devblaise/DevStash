"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { useSidebar } from "@/components/ui/sidebar";

/** On mobile the sidebar covers the page, so close it when the page changes. */
export function CloseSidebarOnNavigate() {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();

  useEffect(() => {
    setOpenMobile(false);
  }, [pathname, setOpenMobile]);

  return null;
}
