import { startImageUpload } from "@/actions/images";
import {
  detectImageType,
  IMAGE_MAX_BYTES,
  IMAGE_SIGNATURE_LENGTH,
  IMAGE_SIZE_ERROR,
  IMAGE_TYPE_ERROR,
  THUMBNAIL_MAX_BYTES,
  THUMBNAIL_TYPES,
  type ImageType,
} from "@/lib/images";
import type { UploadedImage } from "@/lib/validation/images";
import type { ActionResult } from "@/types/actions";

const UNREADABLE_IMAGE_ERROR =
  "This image can't be read. It may be damaged.";
const UPLOAD_ERROR =
  "The upload failed. Check your connection and try again.";

const THUMBNAIL_MAX_WIDTH = 640;
const THUMBNAIL_MAX_HEIGHT = 1280;
// Tried in this order until the small version is small enough.
const THUMBNAIL_QUALITIES = [0.8, 0.6, 0.4];
const THUMBNAIL_SCALES = [1, 0.75, 0.5];

async function readImageType(file: File): Promise<ImageType | null> {
  const start = await file.slice(0, IMAGE_SIGNATURE_LENGTH).arrayBuffer();
  return detectImageType(new Uint8Array(start));
}

/** Why the file can't be used, or null when it can. */
export async function getImageError(file: File): Promise<string | null> {
  if ((await readImageType(file)) === null) return IMAGE_TYPE_ERROR;
  if (file.size > IMAGE_MAX_BYTES) return IMAGE_SIZE_ERROR;
  const image = await createImageBitmap(file).catch(() => null);
  if (!image) return UNREADABLE_IMAGE_ERROR;
  image.close();
  return null;
}

function drawImage(image: ImageBitmap, scale: number): HTMLCanvasElement {
  const fit = Math.min(
    1,
    THUMBNAIL_MAX_WIDTH / image.width,
    THUMBNAIL_MAX_HEIGHT / image.height,
  );
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * fit * scale));
  canvas.height = Math.max(1, Math.round(image.height * fit * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser can't draw on a canvas.");
  context.imageSmoothingQuality = "high";
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas;
}

/** Makes the WebP or, where the browser can't, a JPEG on white. */
async function encodeCanvas(
  canvas: HTMLCanvasElement,
  quality: number,
): Promise<Blob | null> {
  const encode = (type: string) =>
    new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, type, quality),
    );
  const [webp, jpeg] = THUMBNAIL_TYPES;
  const blob = await encode(webp);
  if (blob?.type === webp) return blob;

  // JPEG has no transparency and would show it as black.
  const context = canvas.getContext("2d");
  if (context) {
    context.globalCompositeOperation = "destination-over";
    context.fillStyle = "white";
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  return encode(jpeg);
}

/** The small version for the cards, or null when the image can't be read. */
async function makeThumbnail(file: File): Promise<Blob | null> {
  const image = await createImageBitmap(file).catch(() => null);
  if (!image) return null;
  try {
    for (const scale of THUMBNAIL_SCALES) {
      const canvas = drawImage(image, scale);
      for (const quality of THUMBNAIL_QUALITIES) {
        const blob = await encodeCanvas(canvas, quality);
        if (blob && blob.size <= THUMBNAIL_MAX_BYTES) return blob;
      }
    }
    return null;
  } finally {
    image.close();
  }
}

interface UploadOptions {
  signal: AbortSignal;
  onProgress?: (progress: number) => void;
  // The item whose image is replaced; left out for a new item.
  replacedItemId?: string;
}

// Not fetch(), which can't report how much has been sent.
function sendFile(
  url: string,
  file: Blob,
  type: string,
  { signal, onProgress }: Pick<UploadOptions, "signal" | "onProgress">,
): Promise<void> {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted();
    const request = new XMLHttpRequest();
    request.open("PUT", url);
    request.setRequestHeader("Content-Type", type);
    request.upload.onprogress = ({ loaded, total }) =>
      onProgress?.(loaded / total);
    request.onload = () =>
      request.status === 200
        ? resolve()
        : reject(new Error(`Upload refused: ${request.status}`));
    request.onerror = () => reject(new Error("Upload failed"));
    request.onabort = () => reject(new Error("Upload cancelled"));
    signal.addEventListener("abort", () => request.abort(), { once: true });
    request.send(file);
  });
}

const fail = (error: string) => ({ success: false, data: null, error }) as const;

/**
 * Sends an image and a small version of it straight to the storage service.
 * The result is what createItem() and updateItem() need.
 */
export async function uploadImage(
  file: File,
  options: UploadOptions,
): Promise<ActionResult<UploadedImage>> {
  const [type, thumbnail] = await Promise.all([
    readImageType(file),
    makeThumbnail(file),
  ]);
  if (!type || !thumbnail) return fail(UNREADABLE_IMAGE_ERROR);

  try {
    const start = await startImageUpload({
      type,
      size: file.size,
      thumbnailType: thumbnail.type,
      thumbnailSize: thumbnail.size,
      replacedItemId: options.replacedItemId,
    });
    if (!start.success) return start;

    const { uploadId, imageUrl, thumbnailUrl } = start.data;
    await Promise.all([
      sendFile(imageUrl, file, type, options),
      sendFile(thumbnailUrl, thumbnail, thumbnail.type, {
        signal: options.signal,
      }),
    ]);
    // Cancelled just after the last byte: don't create the item.
    options.signal.throwIfAborted();
    return { success: true, data: { uploadId, fileName: file.name }, error: null };
  } catch (error) {
    if (!options.signal.aborted) console.error("Image not uploaded:", error);
    return fail(UPLOAD_ERROR);
  }
}
