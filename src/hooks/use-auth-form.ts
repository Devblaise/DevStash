import { useState, type FormEvent } from "react";
import { z } from "zod";

import { GENERIC_AUTH_ERROR } from "@/lib/auth-errors";

type FieldErrors = Partial<Record<string, string[]>>;

/**
 * Validates a form with a Zod schema, then submits it. `submit` returns an
 * error message, or null once it has started navigating away — the form stays
 * pending in that case so it cannot be sent twice.
 */
export function useAuthForm<Schema extends z.ZodType>(
  schema: Schema,
  submit: (values: z.output<Schema>) => Promise<string | null>,
  initialError: string | null = null,
) {
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState(initialError);
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setFormError(null);

    const result = schema.safeParse(Object.fromEntries(new FormData(form)));
    if (!result.success) {
      const errors: FieldErrors = z.flattenError(result.error).fieldErrors;
      setFieldErrors(errors);
      form.querySelector<HTMLInputElement>(
        Object.keys(errors).map((name) => `[name="${name}"]`).join(","),
      )?.focus();
      return;
    }

    setFieldErrors({});
    setIsPending(true);
    const message = await submit(result.data).catch(() => GENERIC_AUTH_ERROR);
    if (message) {
      setFormError(message);
      setIsPending(false);
    }
  }

  return { fieldErrors, formError, isPending, handleSubmit };
}
