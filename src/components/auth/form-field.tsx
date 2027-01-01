import { type ComponentProps, type ReactNode } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface FormFieldProps extends ComponentProps<"input"> {
  name: string;
  label: string;
  error?: string;
  // What is expected, shown until there is an error.
  hint?: string;
  // Across from the label, such as a link. It comes after the input for
  // keyboards, so Tab goes straight from one input to the next.
  labelEnd?: ReactNode;
  // On top of the right side of the input.
  inputEnd?: ReactNode;
}

export function FormField({
  name,
  label,
  error,
  hint,
  labelEnd,
  inputEnd,
  ...props
}: FormFieldProps) {
  const message = error ?? hint;
  const messageId = `${name}-message`;

  return (
    <div className="relative flex flex-col gap-2">
      <Label htmlFor={name}>{label}</Label>
      <div className="relative">
        <Input
          id={name}
          name={name}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          {...props}
        />
        {inputEnd}
      </div>
      {labelEnd ? (
        <div className="absolute top-0 right-0 text-sm leading-none">
          {labelEnd}
        </div>
      ) : null}
      {message ? (
        <p
          id={messageId}
          className={`text-sm ${error ? "text-destructive" : "text-muted-foreground"}`}
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}
