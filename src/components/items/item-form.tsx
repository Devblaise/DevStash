"use client";

import type { ReactNode } from "react";

import { FormError } from "@/components/auth/form-error";
import { FormField } from "@/components/auth/form-field";
import { SubmitButton } from "@/components/auth/submit-button";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { useAuthForm } from "@/hooks/use-auth-form";
import type { ItemWithMeta } from "@/lib/db/items";
import {
  getItemSchema,
  getTypeFields,
  type ItemValues,
} from "@/lib/validation/items";

export interface CollectionOption {
  id: string;
  name: string;
}

interface ItemFormProps {
  typeId: string;
  collections: CollectionOption[];
  // The item being edited; left out when creating one.
  item?: ItemWithMeta;
  submitLabel: string;
  // Returns an error message, or null when the item was saved.
  onSubmit: (values: ItemValues) => Promise<string | null>;
  onChange: () => void;
  // Shown above the fields, e.g. the type picker.
  children?: ReactNode;
}

interface TextareaFieldProps {
  name: string;
  label: string;
  defaultValue: string;
  error?: string;
  className?: string;
  spellCheck?: boolean;
}

function TextareaField({ name, label, error, ...props }: TextareaFieldProps) {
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

export function ItemForm({
  typeId,
  collections,
  item,
  submitLabel,
  onSubmit,
  onChange,
  children,
}: ItemFormProps) {
  const { fieldErrors, formError, isPending, handleSubmit } = useAuthForm(
    getItemSchema(typeId),
    onSubmit,
  );
  const fields = getTypeFields(typeId);

  // Fields the type doesn't have are hidden, not removed, so switching type
  // and back keeps what was typed. The schema ignores them.
  return (
    <form
      method="post"
      noValidate
      onSubmit={handleSubmit}
      onChange={onChange}
      className="flex min-w-0 flex-col gap-4"
    >
      {children}
      <FormField
        name="title"
        label="Title"
        defaultValue={item?.title}
        // The Edit button that had focus is gone once the form shows.
        autoFocus={item !== undefined}
        autoComplete="off"
        error={fieldErrors.title?.[0]}
      />
      <TextareaField
        name="description"
        label="Description (optional)"
        defaultValue={item?.description ?? ""}
        className="max-h-40"
        error={fieldErrors.description?.[0]}
      />
      <div hidden={!fields.url}>
        <FormField
          name="url"
          label="URL"
          type="url"
          defaultValue={item?.url ?? ""}
          placeholder="https://"
          autoComplete="off"
          error={fieldErrors.url?.[0]}
        />
      </div>
      <div hidden={!fields.content}>
        <TextareaField
          name="content"
          label="Content"
          defaultValue={item?.content ?? ""}
          className="max-h-80 min-h-40 font-mono"
          spellCheck={false}
          error={fieldErrors.content?.[0]}
        />
      </div>
      <div hidden={!fields.language}>
        <FormField
          name="language"
          label="Language (optional)"
          defaultValue={item?.language ?? ""}
          placeholder="e.g. ts, python, bash"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          error={fieldErrors.language?.[0]}
        />
      </div>
      <FormField
        name="tags"
        label="Tags (optional)"
        defaultValue={item?.tags.join(", ")}
        placeholder="Separate with commas"
        autoComplete="off"
        autoCapitalize="none"
        error={fieldErrors.tags?.[0]}
      />
      <div className="flex flex-col gap-2">
        <Label htmlFor="collectionId">Collection</Label>
        <NativeSelect
          id="collectionId"
          name="collectionId"
          defaultValue={item?.collectionId ?? ""}
          className="w-full"
        >
          <NativeSelectOption value="">No collection</NativeSelectOption>
          {collections.map((collection) => (
            <NativeSelectOption key={collection.id} value={collection.id}>
              {collection.name}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>
      <FormError message={formError} />
      <SubmitButton
        label={submitLabel}
        pendingLabel="Saving…"
        isPending={isPending}
      />
    </form>
  );
}
