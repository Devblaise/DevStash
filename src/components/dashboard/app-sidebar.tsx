import Link from "next/link";
import {
  Boxes,
  ChevronRight,
  Clock,
  Code,
  File,
  FileText,
  Folder,
  Image,
  Link as LinkIcon,
  MessageSquare,
  Plus,
  Sparkles,
  Star,
  Terminal,
  type LucideIcon,
} from "lucide-react";

import { Brand } from "@/components/dashboard/brand";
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
import { collections, currentUser, items, itemTypes } from "@/lib/mock-data";

// Maps the lucide icon names stored in mock data to their components.
const typeIcons: Record<string, LucideIcon> = {
  Code,
  MessageSquare,
  FileText,
  Terminal,
  File,
  Image,
  Link: LinkIcon,
};

const mainNav = [
  { title: "All Items", href: "/dashboard", icon: Boxes, badge: items.length },
  { title: "Favorites", href: "/favorites", icon: Star },
  { title: "Recently Used", href: "/recently-used", icon: Clock },
];

// e.g. "Snippet" -> /items/snippets
function typeHref(name: string) {
  return `/items/${name.toLowerCase()}s`;
}

export function AppSidebar() {
  const initials = currentUser.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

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
              {itemTypes.map((type) => {
                const Icon = typeIcons[type.icon] ?? Folder;
                return (
                  <SidebarMenuItem key={type.id}>
                    <SidebarMenuButton render={<Link href={typeHref(type.name)} />}>
                      <Icon style={{ color: type.color }} />
                      <span>{type.name}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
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
                        <Folder />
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
        {!currentUser.isPro ? (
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
                {currentUser.image ? (
                  <AvatarImage src={currentUser.image} alt={currentUser.name} />
                ) : null}
                <AvatarFallback className="rounded-md">{initials}</AvatarFallback>
              </Avatar>
              <div className="flex flex-col text-left leading-tight">
                <span className="truncate text-sm font-medium">{currentUser.name}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {currentUser.email}
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
