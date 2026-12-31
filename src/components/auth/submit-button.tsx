import { LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SubmitButtonProps {
  label: string;
  pendingLabel: string;
  isPending: boolean;
  isDestructive?: boolean;
}

export function SubmitButton({
  label,
  pendingLabel,
  isPending,
  isDestructive = false,
}: SubmitButtonProps) {
  return (
    <Button
      type="submit"
      size="lg"
      variant={isDestructive ? "destructive" : "default"}
      disabled={isPending}
      className={cn(
        "w-full",
        !isDestructive && "bg-emerald-600 text-white hover:bg-emerald-700",
      )}
    >
      {isPending ? <LoaderCircle className="size-4 animate-spin" /> : null}
      {isPending ? pendingLabel : label}
    </Button>
  );
}
