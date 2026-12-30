import { type ReactNode } from "react";

import { Brand } from "@/components/dashboard/brand";
import { Card, CardContent } from "@/components/ui/card";

interface AuthCardProps {
  title: string;
  description: string;
  children: ReactNode;
}

// Shared frame for the sign-in and register pages.
export function AuthCard({ title, description, children }: AuthCardProps) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 p-6">
      <Brand />
      <Card className="w-full max-w-sm">
        <CardContent className="flex flex-col gap-5 py-2">
          <div className="flex flex-col gap-1 text-center">
            <h1 className="text-lg font-semibold">{title}</h1>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
          {children}
        </CardContent>
      </Card>
    </main>
  );
}
