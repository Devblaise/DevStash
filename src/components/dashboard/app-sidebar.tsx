import Link from "next/link";
import {
  Boxes,
  ChevronRight,
  Clock,
  Folder,
  Plus,
  Sparkles,
  Star,
} from "lucide-react";

import { Brand } from "@/components/dashboard/brand";
import { TypeIcon } from "@/components/dashboard/type-icon";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { getCollections } from "@/lib/db/collections";
import { getItemTypes } from "@/lib/db/item-types";
import { getItemStats } from "@/lib/db/items";
import { getCurrentUser } from "@/lib/db/user";
import { getInitials } from "@/lib/format";

// e.g. "Snippet" -> /items/snippets
function typeHref(name: string) {
  return `/items/${name.toLowerCase()}s`;
}

export async function AppSidebar() {
  const [user, itemTypes, collections, itemStats] = await Promise.all([
    getCurrentUser(),
    getItemTypes(),
    getCollections(),
    getItemStats(),
  ]);
  const displayName = user.name ?? user.email;

  const mainNav = [
    { title: "All Items", href: "/dashboard", icon: Boxes, badge: itemStats.total },
    { title: "Favorites", href: "/favorites", icon: Star },
    { title: "Recently Used", href: "/recently-used", icon: Clock },
  ];

  return (
    <Sidebar>
      <SidebarHeader className="h-14 justify-center border-b border-border px-4">
        <Brand />
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <Button className="w-full justify-start gap-2 bg-emerald-600 text-white hover:bg-emerald-700">
              <Plus className="size-4" />
              New Item
            </Button>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainNav.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton render={<Link href={item.href} />}>
                    <item.icon />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                  {item.badge ? (
                    <SidebarMenuBadge>{item.badge}</SidebarMenuBadge>
                  ) : null}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Types</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {itemTypes.map((type) => (
                <SidebarMenuItem key={type.id}>
                  <SidebarMenuButton render={<Link href={typeHref(type.name)} />}>
                    <TypeIcon name={type.icon ?? ""} color={type.color ?? undefined} />
                    <span>{type.name}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <Collapsible defaultOpen>
          <SidebarGroup>
            <SidebarGroupLabel
              render={<CollapsibleTrigger />}
              className="group/collapsible w-full cursor-pointer hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              Collections
              <ChevronRight className="ml-auto transition-transform group-data-[panel-open]/collapsible:rotate-90" />
            </SidebarGroupLabel>
            <CollapsibleContent>
              <SidebarGroupContent>
                <SidebarMenu>
                  {collections.map((collection) => (
                    <SidebarMenuItem key={collection.id}>
                      <SidebarMenuButton render={<Link href={`/collections/${collection.id}`} />}>
                        <Folder
                          style={
                            collection.accentColor
                              ? { color: collection.accentColor }
                              : undefined
                          }
                        />
                        <span>{collection.name}</span>
                      </SidebarMenuButton>
                      <SidebarMenuBadge>{collection.itemCount}</SidebarMenuBadge>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </CollapsibleContent>
          </SidebarGroup>
        </Collapsible>
      </SidebarContent>

      <SidebarFooter className="gap-2 border-t border-border">
        {!user.isPro ? (
          <div className="rounded-lg border border-sidebar-border bg-sidebar-accent/40 p-3">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Sparkles className="size-4 text-emerald-500" />
              Upgrade to Pro
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Unlock AI features, unlimited items, and file uploads.
            </p>
            <Button
              size="sm"
              className="mt-3 w-full bg-emerald-600 text-white hover:bg-emerald-700"
            >
              Upgrade
            </Button>
          </div>
        ) : null}

        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg">
              <Avatar className="size-8 rounded-md">
                {user.image ? (
                  <AvatarImage src={user.image} alt={displayName} />
                ) : null}
                <AvatarFallback className="rounded-md">{getInitials(displayName)}</AvatarFallback>
              </Avatar>
              <div className="flex flex-col text-left leading-tight">
                <span className="truncate text-sm font-medium">{displayName}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {user.email}
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
