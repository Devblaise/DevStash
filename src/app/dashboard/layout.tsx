import { Brand } from "@/components/dashboard/brand";
import { Sidebar } from "@/components/dashboard/sidebar";
import { TopBar } from "@/components/dashboard/top-bar";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex h-full flex-col">
      <header className="flex h-14 shrink-0 border-b border-border">
        <div className="hidden w-64 shrink-0 items-center border-r border-border px-4 md:flex">
          <Brand />
        </div>
        <TopBar />
      </header>
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
