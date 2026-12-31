import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
      <div className="flex flex-col gap-1">
        <h1 className="text-lg font-semibold">Page not found</h1>
        <p className="text-sm text-muted-foreground">
          This page doesn&apos;t exist, or it hasn&apos;t been built yet.
        </p>
      </div>
      <Link href="/dashboard" className="text-sm underline underline-offset-4">
        Go to the dashboard
      </Link>
    </main>
  );
}
