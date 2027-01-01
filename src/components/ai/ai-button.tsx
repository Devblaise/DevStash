import { LoaderCircle, type LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

interface AiButtonProps {
  icon: LucideIcon;
  label: string;
  pendingLabel: string;
  isPending: boolean;
  isDisabled: boolean;
  onClick: () => void;
}

export function AiButton({
  icon: Icon,
  label,
  pendingLabel,
  isPending,
  isDisabled,
  onClick,
}: AiButtonProps) {
  return (
    <Button
      type="button"
      variant="outline"
      disabled={isDisabled || isPending}
      // Keeps the keyboard's place while waiting for the answer.
      focusableWhenDisabled
      onClick={onClick}
      className="aria-disabled:cursor-default aria-disabled:opacity-60"
    >
      {isPending ? (
        <LoaderCircle className="animate-spin" />
      ) : (
        <Icon className="text-emerald-500" />
      )}
      {isPending ? pendingLabel : label}
    </Button>
  );
}
