import { Suspense } from "react";

import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { AppSidebarSkeleton } from "@/components/dashboard/app-sidebar-skeleton";
import { CloseSidebarOnNavigate } from "@/components/dashboard/close-sidebar-on-navigate";
import { TopBar } from "@/components/dashboard/top-bar";
import { ItemDrawer } from "@/components/items/item-drawer";
import { ItemDrawerProvider } from "@/components/items/item-drawer-provider";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { getCollections } from "@/lib/db/collections";
import { getCurrentUser } from "@/lib/db/user";

async function ItemDrawerWithCollections() {
  const collections = await getCollections();
  return (
    <ItemDrawer
      collections={collections.map(({ id, name }) => ({ id, name }))}
    />
  );
}

// Shared by every signed-in page.
export default async function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Only the session is awaited, so signed-out visitors are redirected before
  // anything is sent. The sidebar and page data then stream in.
  await getCurrentUser();

  // App shell: fixed to the viewport height so the header stays put and only the
  // content area scrolls.
  return (
    <SidebarProvider className="h-svh">
      {/* First, so it is listening before the page's effects show a toast. */}
      <Toaster />
      <CloseSidebarOnNavigate />
      <Suspense fallback={<AppSidebarSkeleton />}>
        <AppSidebar />
      </Suspense>
      <SidebarInset className="min-w-0">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border px-4">
          <SidebarTrigger className="-ml-1" />
          {/* It loads the collections, which must not hold up the page. */}
          <Suspense fallback={<Skeleton className="h-8 flex-1" />}>
            <TopBar />
          </Suspense>
        </header>
        <ItemDrawerProvider>
          <div className="min-h-0 flex-1 overflow-y-auto p-6">{children}</div>
          <Suspense fallback={null}>
            <ItemDrawerWithCollections />
          </Suspense>
        </ItemDrawerProvider>
      </SidebarInset>
    </SidebarProvider>
  );
}
