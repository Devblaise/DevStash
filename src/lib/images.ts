// Rules for uploaded images, shared by the browser and the server.

export const IMAGE_MAX_BYTES = 5 * 1024 * 1024;
export const THUMBNAIL_MAX_BYTES = 200 * 1024;

export const IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
] as const;
// Not every browser can make WebP; those make JPEG.
export const THUMBNAIL_TYPES = ["image/webp", "image/jpeg"] as const;

export type ImageType = (typeof IMAGE_TYPES)[number];

export const IMAGE_TYPE_ERROR = "Use a PNG, JPEG, WebP or GIF image.";
export const IMAGE_SIZE_ERROR = "Use an image of at most 5 MB.";

/** How many of a file's first bytes detectImageType() needs. */
export const IMAGE_SIGNATURE_LENGTH = 12;

/** The type according to the file's first bytes; its name can be wrong. */
export function detectImageType(bytes: Uint8Array): ImageType | null {
  const text = String.fromCharCode(...bytes.slice(0, IMAGE_SIGNATURE_LENGTH));
  if (text.startsWith("\x89PNG\r\n\x1a\n")) return "image/png";
  if (text.startsWith("\xff\xd8\xff")) return "image/jpeg";
  if (/^GIF8[79]a/.test(text)) return "image/gif";
  if (/^RIFF[^]{4}WEBP/.test(text)) return "image/webp";
  return null;
}
