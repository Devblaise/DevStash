import type { ReactNode } from "react";
import {
  Boxes,
  ChevronRight,
  Clock,
  Folder,
  Plus,
  Star,
} from "lucide-react";

import { UserMenu } from "@/components/auth/user-menu";
import { NewCollectionDialog } from "@/components/collections/new-collection-dialog";
import { Brand } from "@/components/dashboard/brand";
import { PlanUsage } from "@/components/dashboard/plan-usage";
import { SidebarLink } from "@/components/dashboard/sidebar-link";
import { TypeIcon } from "@/components/dashboard/type-icon";
import { NewItemButton } from "@/components/items/new-item-button";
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
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { getCollections } from "@/lib/db/collections";
import { getItemStats, getItemTypeCounts } from "@/lib/db/items";
import { getCurrentUser } from "@/lib/db/user";
import { getTypeSlug } from "@/lib/item-type-slug";
import { cn } from "@/lib/utils";

interface CollapsibleSectionProps {
  title: string;
  count: number;
  // A button beside the heading. The heading is a button itself, so the two
  // can't be nested.
  action?: ReactNode;
  children: ReactNode;
}

/** A sidebar list with its total, folded by clicking the heading. */
function CollapsibleSection({
  title,
  count,
  action,
  children,
}: CollapsibleSectionProps) {
  return (
    <Collapsible defaultOpen>
      <SidebarGroup>
        <SidebarGroupLabel
          render={<CollapsibleTrigger />}
          className={cn(
            "group/collapsible w-full cursor-pointer hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
            action && "pr-9",
          )}
        >
          {title}
          <span className="ml-1.5 tabular-nums">({count})</span>
          <ChevronRight className="ml-auto transition-transform group-data-[panel-open]/collapsible:rotate-90" />
        </SidebarGroupLabel>
        {action}
        <CollapsibleContent>
          <SidebarGroupContent>
            <SidebarMenu>{children}</SidebarMenu>
          </SidebarGroupContent>
        </CollapsibleContent>
      </SidebarGroup>
    </Collapsible>
  );
}

export async function AppSidebar() {
  const [user, itemTypes, collections, itemStats] = await Promise.all([
    getCurrentUser(),
    getItemTypeCounts(),
    getCollections(),
    getItemStats(),
  ]);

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
            <NewItemButton
              trigger={<Button variant="brand" className="w-full" />}
            >
              <Plus />
              New Item
            </NewItemButton>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainNav.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarLink href={item.href}>
                    <item.icon />
                    <span>{item.title}</span>
                  </SidebarLink>
                  {item.badge ? (
                    <SidebarMenuBadge className="text-muted-foreground">{item.badge}</SidebarMenuBadge>
                  ) : null}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <CollapsibleSection title="Types" count={itemTypes.length}>
          {itemTypes.map((type) => (
            <SidebarMenuItem key={type.id}>
              <SidebarLink href={`/items/${getTypeSlug(type.name)}`}>
                <TypeIcon name={type.icon ?? ""} color={type.color ?? undefined} />
                <span>{type.name}</span>
              </SidebarLink>
              <SidebarMenuBadge className="text-muted-foreground">{type.count}</SidebarMenuBadge>
            </SidebarMenuItem>
          ))}
        </CollapsibleSection>

        <CollapsibleSection
          title="Collections"
          count={collections.length}
          action={
            <NewCollectionDialog
              trigger={<SidebarGroupAction aria-label="New collection" />}
            >
              <Plus />
            </NewCollectionDialog>
          }
        >
          {collections.map((collection) => (
            <SidebarMenuItem key={collection.id}>
              <SidebarLink href={`/collections/${collection.id}`}>
                <Folder
                  style={
                    collection.accentColor
                      ? { color: collection.accentColor }
                      : undefined
                  }
                />
                <span>{collection.name}</span>
              </SidebarLink>
              <SidebarMenuBadge className="text-muted-foreground">{collection.itemCount}</SidebarMenuBadge>
            </SidebarMenuItem>
          ))}
        </CollapsibleSection>
      </SidebarContent>

      <SidebarFooter className="gap-2 border-t border-border">
        {!user.isPro ? (
          <PlanUsage
            counts={{ items: itemStats.total, collections: collections.length }}
          />
        ) : null}

        <SidebarMenu>
          <SidebarMenuItem>
            <UserMenu
              name={user.name}
              email={user.email}
              image={user.image}
              variant="sidebar"
            />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
