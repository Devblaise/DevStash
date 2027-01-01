"use client";

import { useRef, useState, type ReactNode } from "react";

import { FormError } from "@/components/auth/form-error";
import { FormField } from "@/components/auth/form-field";
import { SubmitButton } from "@/components/auth/submit-button";
import { CodeField } from "@/components/code/code-field";
import { ImageField } from "@/components/items/image-field";
import { TextareaField } from "@/components/textarea-field";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { useAuthForm } from "@/hooks/use-auth-form";
import { getCodeLanguage, isCodeType } from "@/lib/code-language";
import type { ItemWithMeta } from "@/lib/db/items";
import {
  getItemFormSchema,
  getTypeFields,
  TITLE_MAX_LENGTH,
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
  // The collection chosen at first when creating an item.
  defaultCollectionId?: string;
  submitLabel: string;
  // Returns an error message, or null when the item was saved. The image is
  // the one that was chosen: always for a new item of a type that has one, and
  // only to replace the old one when editing.
  onSubmit: (values: ItemValues, image?: File) => Promise<string | null>;
  // How much of the image is uploaded, from 0 to 1; null when not uploading.
  uploadProgress?: number | null;
  onChange: () => void;
  // Shown above the fields, e.g. the type picker.
  children?: ReactNode;
}

export function ItemForm({
  typeId,
  collections,
  item,
  defaultCollectionId = "",
  submitLabel,
  onSubmit,
  uploadProgress = null,
  onChange,
  children,
}: ItemFormProps) {
  const { fieldErrors, formError, isPending, handleSubmit } = useAuthForm(
    getItemFormSchema(typeId, item === undefined),
    ({ image, ...values }) => onSubmit(values, image),
  );
  const fields = getTypeFields(typeId);
  // Kept here because the content moves between two kinds of field when the
  // type changes.
  const [content, setContent] = useState(item?.content ?? "");
  const [language, setLanguage] = useState(item?.language ?? "");
  const [image, setImage] = useState<File | null>(null);
  const titleRef = useRef<HTMLInputElement>(null);

  function chooseImage(file: File) {
    setImage(file);
    onChange();
    const title = titleRef.current;
    // Browsers call every copied picture "image.png", which says nothing.
    if (title && !title.value.trim() && file.name !== "image.png") {
      const name = file.name.replace(/\.[^.]+$/, "");
      title.value = name.slice(0, TITLE_MAX_LENGTH);
    }
  }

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
      {fields.image ? (
        <ImageField
          file={image}
          current={item}
          onChoose={chooseImage}
          onKeepCurrent={() => setImage(null)}
          isDisabled={isPending}
          progress={uploadProgress}
          error={fieldErrors.image?.[0]}
        />
      ) : null}
      <FormField
        ref={titleRef}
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
        {isCodeType(typeId) ? (
          <CodeField
            name="content"
            label="Content"
            value={content}
            onChange={(value) => {
              setContent(value);
              // The editor doesn't send the form a change event.
              onChange();
            }}
            language={getCodeLanguage(typeId, language)}
            error={fieldErrors.content?.[0]}
          />
        ) : (
          <TextareaField
            name="content"
            label="Content"
            defaultValue={content}
            onChange={(event) => setContent(event.target.value)}
            className="max-h-80 min-h-40 font-mono"
            spellCheck={false}
            error={fieldErrors.content?.[0]}
          />
        )}
      </div>
      <div hidden={!fields.language}>
        <FormField
          name="language"
          label="Language (optional)"
          value={language}
          onChange={(event) => setLanguage(event.target.value)}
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
          defaultValue={item ? (item.collectionId ?? "") : defaultCollectionId}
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
