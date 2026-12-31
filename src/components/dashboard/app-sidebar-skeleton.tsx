import { Brand } from "@/components/dashboard/brand";
import { Sidebar, SidebarContent, SidebarHeader } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";

export function AppSidebarSkeleton() {
  return (
    <Sidebar>
      <SidebarHeader className="h-14 justify-center border-b border-border px-4">
        <Brand />
      </SidebarHeader>
      <SidebarContent className="p-2">
        {Array.from({ length: 10 }, (_, index) => (
          <Skeleton key={index} className="h-8 shrink-0" />
        ))}
      </SidebarContent>
    </Sidebar>
  );
}
