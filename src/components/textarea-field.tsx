import type { ChangeEventHandler } from "react";

import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface TextareaFieldProps {
  name: string;
  label: string;
  defaultValue?: string;
  value?: string;
  error?: string;
  className?: string;
  spellCheck?: boolean;
  onChange?: ChangeEventHandler<HTMLTextAreaElement>;
}

export function TextareaField({ name, label, error, ...props }: TextareaFieldProps) {
  const errorId = `${name}-error`;

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={name}>{label}</Label>
      <Textarea
        id={name}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...props}
      />
      {error ? (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
