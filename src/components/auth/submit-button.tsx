import { LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";

interface SubmitButtonProps {
  label: string;
  pendingLabel: string;
  isPending: boolean;
}

export function SubmitButton({
  label,
  pendingLabel,
  isPending,
}: SubmitButtonProps) {
  return (
    <Button
      type="submit"
      size="lg"
      disabled={isPending}
      className="w-full bg-emerald-600 text-white hover:bg-emerald-700"
    >
      {isPending ? <LoaderCircle className="size-4 animate-spin" /> : null}
      {isPending ? pendingLabel : label}
    </Button>
  );
}
