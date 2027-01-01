import { z } from "zod";

import {
  IMAGE_MAX_BYTES,
  IMAGE_SIZE_ERROR,
  IMAGE_TYPE_ERROR,
  IMAGE_TYPES,
  THUMBNAIL_MAX_BYTES,
  THUMBNAIL_TYPES,
} from "@/lib/images";

const FILE_NAME_MAX_LENGTH = 255;

/** What the browser says about the files it wants to upload. */
export const imageUploadSchema = z.object({
  type: z.enum(IMAGE_TYPES, IMAGE_TYPE_ERROR),
  size: z.int().positive().max(IMAGE_MAX_BYTES, IMAGE_SIZE_ERROR),
  thumbnailType: z.enum(THUMBNAIL_TYPES),
  thumbnailSize: z.int().positive().max(THUMBNAIL_MAX_BYTES),
  // The item whose image this one replaces.
  replacedItemId: z.string().min(1).optional(),
});

export type ImageUpload = z.output<typeof imageUploadSchema>;

/** A finished upload that an item is created from. */
export const uploadedImageSchema = z.object({
  uploadId: z.uuid(),
  // Only shown to the user; the server chooses the name in storage.
  fileName: z
    .string()
    .transform((name) => name.trim().slice(0, FILE_NAME_MAX_LENGTH) || "image"),
});

export type UploadedImage = z.output<typeof uploadedImageSchema>;
