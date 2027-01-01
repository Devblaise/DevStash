import "server-only";

import { randomUUID } from "node:crypto";

import { NoSuchKey } from "@aws-sdk/client-s3";

import {
  detectImageType,
  IMAGE_MAX_BYTES,
  IMAGE_SIGNATURE_LENGTH,
  IMAGE_TYPE_ERROR,
  IMAGE_TYPES,
  THUMBNAIL_MAX_BYTES,
  THUMBNAIL_TYPES,
} from "@/lib/images";
import { ActionError } from "@/lib/run-action";
import {
  copyFile,
  deleteFiles,
  deleteFilesUnder,
  getFilesPrefix,
  getPendingPrefix,
  getUploadUrl,
  readFileStart,
} from "@/lib/storage";
import type { ImageUpload, UploadedImage } from "@/lib/validation/images";

const ABANDONED_AFTER_MS = 24 * 60 * 60 * 1000;

function getKeys(prefix: string, id: string) {
  return { image: `${prefix}${id}/image`, thumbnail: `${prefix}${id}/thumbnail` };
}

export interface ImageUploadLinks {
  uploadId: string;
  imageUrl: string;
  thumbnailUrl: string;
}

export async function createUploadLinks(
  userId: string,
  upload: ImageUpload,
): Promise<ImageUploadLinks> {
  const uploadId = randomUUID();
  const keys = getKeys(getPendingPrefix(userId), uploadId);
  const [imageUrl, thumbnailUrl] = await Promise.all([
    getUploadUrl(keys.image, upload.type, upload.size),
    getUploadUrl(keys.thumbnail, upload.thumbnailType, upload.thumbnailSize),
  ]);
  return { uploadId, imageUrl, thumbnailUrl };
}

/** Neon doesn't run automatic deletion rules, so the app does this itself. */
export function deleteAbandonedUploads(userId: string): Promise<void> {
  const before = new Date(Date.now() - ABANDONED_AFTER_MS);
  return deleteFilesUnder(getPendingPrefix(userId), before);
}

/** Checks the stored file itself, and returns its real size. */
async function checkImage(
  key: string,
  types: readonly string[],
  maxBytes: number,
): Promise<number> {
  const { type, size, bytes } = await readFileStart(key, IMAGE_SIGNATURE_LENGTH);
  const isAllowed =
    type !== undefined && types.includes(type) && detectImageType(bytes) === type;
  if (!isAllowed || !(size <= maxBytes)) throw new ActionError(IMAGE_TYPE_ERROR);
  return size;
}

export interface StoredImage {
  fileKey: string;
  fileName: string;
  fileSize: number;
  thumbnailKey: string;
  thumbnailSize: number;
}

/**
 * Moves a finished upload to its final place and checks it there. In that
 * order, because the upload links still work for a while and could replace a
 * file between checking and copying it.
 */
export async function storeImage(
  userId: string,
  { uploadId, fileName }: UploadedImage,
): Promise<StoredImage> {
  const pending = getKeys(getPendingPrefix(userId), uploadId);
  const stored = getKeys(getFilesPrefix(userId), randomUUID());

  try {
    // One by one, so no copy is still being made when a failure is cleaned up.
    await copyFile(pending.image, stored.image);
    await copyFile(pending.thumbnail, stored.thumbnail);
    const [fileSize, thumbnailSize] = await Promise.all([
      checkImage(stored.image, IMAGE_TYPES, IMAGE_MAX_BYTES),
      checkImage(stored.thumbnail, THUMBNAIL_TYPES, THUMBNAIL_MAX_BYTES),
    ]);
    return {
      fileKey: stored.image,
      fileName,
      fileSize,
      thumbnailKey: stored.thumbnail,
      thumbnailSize,
    };
  } catch (error) {
    await deleteFiles([stored.image, stored.thumbnail]);
    if (error instanceof NoSuchKey) {
      throw new ActionError("The uploaded image is gone. Please try again.");
    }
    throw error;
  } finally {
    await deleteFiles([pending.image, pending.thumbnail]);
  }
}
