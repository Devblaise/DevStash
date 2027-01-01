import { CircleCheck } from "lucide-react";
import type { ReactNode } from "react";

/** Good news above a form, such as a password that was changed. */
export function FormNotice({ children }: { children: ReactNode }) {
  return (
    <p
      role="status"
      className="flex gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm"
    >
      <CircleCheck
        aria-hidden="true"
        className="mt-0.5 size-4 shrink-0 text-emerald-500"
      />
      {children}
    </p>
  );
}
