"use server";

import { after } from "next/server";

import { requireStorageSpace } from "@/lib/db/plan";
import {
  createUploadLinks,
  deleteAbandonedUploads,
  type ImageUploadLinks,
} from "@/lib/image-storage";
import { prisma } from "@/lib/prisma";
import { runForUser } from "@/lib/run-action";
import { imageUploadSchema } from "@/lib/validation/images";
import type { ActionResult } from "@/types/actions";

/** Gives the browser links to upload an image and its small version with. */
export async function startImageUpload(
  values: unknown,
): Promise<ActionResult<ImageUploadLinks>> {
  return runForUser(
    async (userId) => {
      const upload = imageUploadSchema.parse(values);
      // Checked again when the item is created. This one saves the user from
      // uploading an image that can't be kept.
      const size = upload.size + upload.thumbnailSize;
      await requireStorageSpace(
        prisma,
        userId,
        size,
        upload.replacedItemId,
      );

      after(() => deleteAbandonedUploads(userId));
      return createUploadLinks(userId, upload);
    },
    { prismaErrors: {}, shouldRefresh: false },
  );
}
