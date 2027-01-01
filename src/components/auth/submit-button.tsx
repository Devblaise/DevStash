import { LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";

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
      variant={isDestructive ? "destructive" : "brand"}
      disabled={isPending}
      className="w-full"
    >
      {isPending ? <LoaderCircle className="size-4 animate-spin" /> : null}
      {isPending ? pendingLabel : label}
    </Button>
  );
}
