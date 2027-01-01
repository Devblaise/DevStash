import { z } from "zod";

export const TITLE_MAX_LENGTH = 200;
export const DESCRIPTION_MAX_LENGTH = 500;
const CONTENT_MAX_LENGTH = 50_000;
export const LANGUAGE_MAX_LENGTH = 30;
const URL_MAX_LENGTH = 2_000;
export const TAGS_MAX_COUNT = 10;
export const TAG_MAX_LENGTH = 30;

interface TypeFields {
  content: boolean;
  language: boolean;
  url: boolean;
  image: boolean;
}

// The built-in types a user can create, by id. File is missing because
// only images can be uploaded so far.
const FIELDS_BY_TYPE = new Map<string, TypeFields>([
  ["type_snippet", { content: true, language: true, url: false, image: false }],
  ["type_prompt", { content: true, language: false, url: false, image: false }],
  ["type_note", { content: true, language: false, url: false, image: false }],
  ["type_command", { content: true, language: true, url: false, image: false }],
  ["type_image", { content: false, language: false, url: false, image: true }],
  ["type_url", { content: false, language: false, url: true, image: false }],
]);

const NO_EXTRA_FIELDS: TypeFields = {
  content: false,
  language: false,
  url: false,
  image: false,
};

export function isCreatableType(typeId: string): boolean {
  return FIELDS_BY_TYPE.has(typeId);
}

/** Which fields a type has besides the ones every item has. */
export function getTypeFields(typeId: string): TypeFields {
  return FIELDS_BY_TYPE.get(typeId) ?? NO_EXTRA_FIELDS;
}

function optionalText(label: string, maxLength: number) {
  return z
    .string()
    .trim()
    .max(maxLength, `${label} must be at most ${maxLength} characters.`)
    .nullable()
    .transform((value) => value || null);
}

// Not trimmed, because leading spaces can matter in code.
const content = z
  .string()
  .refine((value) => value.trim() !== "", "Enter some content.")
  .max(
    CONTENT_MAX_LENGTH,
    `Content must be at most ${CONTENT_MAX_LENGTH.toLocaleString("en")} characters.`,
  );

const language = optionalText("Language", LANGUAGE_MAX_LENGTH).transform(
  (value) => value?.toLowerCase() ?? null,
);

// Only web addresses: a "javascript:" link would run code when clicked.
const url = z
  .string()
  .trim()
  .max(URL_MAX_LENGTH, `URL must be at most ${URL_MAX_LENGTH} characters.`)
  .pipe(
    z.url({
      protocol: /^https?$/,
      error: "Enter a web address that starts with http:// or https://.",
    }),
  );

export function normalizeTags(value: string | string[]): string[] {
  const names = Array.isArray(value) ? value : value.split(",");
  const cleaned = names.map((name) =>
    name.trim().replace(/^#+/, "").trim().toLowerCase(),
  );
  return [...new Set(cleaned.filter(Boolean))];
}

const tags = z
  .union([z.string(), z.array(z.string())])
  .transform(normalizeTags)
  .pipe(
    z
      .array(
        z
          .string()
          .max(
            TAG_MAX_LENGTH,
            `Each tag must be at most ${TAG_MAX_LENGTH} characters.`,
          ),
      )
      .max(TAGS_MAX_COUNT, `Use at most ${TAGS_MAX_COUNT} tags.`),
  );

// Undefined makes Prisma leave the column alone.
const notApplicable = z
  .unknown()
  .optional()
  .transform(() => undefined);

/**
 * Schema for creating or editing an item of the given type. It also accepts
 * its own output, because the form and the server both run it.
 */
export function getItemSchema(typeId: string) {
  const fields = getTypeFields(typeId);

  return z.object({
    title: z
      .string()
      .trim()
      .min(1, "Enter a title.")
      .max(
        TITLE_MAX_LENGTH,
        `Title must be at most ${TITLE_MAX_LENGTH} characters.`,
      ),
    description: optionalText("Description", DESCRIPTION_MAX_LENGTH),
    content: fields.content ? content : notApplicable,
    language: fields.language ? language : notApplicable,
    url: fields.url ? url : notApplicable,
    tags,
    collectionId: z
      .string()
      .nullable()
      .transform((value) => value || null),
  });
}

export type ItemValues = z.output<ReturnType<typeof getItemSchema>>;

// An empty file input gives a file without a name or content.
const imageFile = z.custom<File>(
  (value) => value instanceof File && value.size > 0,
  "Choose an image.",
);

const optionalImageFile = z
  .unknown()
  .transform((value) =>
    value instanceof File && value.size > 0 ? value : undefined,
  );

/**
 * The same schema for the form, which also holds the chosen image. The file is
 * uploaded separately, so the server never gets it with the other fields.
 */
export function getItemFormSchema(typeId: string, isNew: boolean) {
  const image = isNew ? imageFile : optionalImageFile;
  return getItemSchema(typeId).extend({
    image: getTypeFields(typeId).image ? image : notApplicable,
  });
}
