import "server-only";

import { refresh } from "next/cache";

import { Prisma } from "@/generated/prisma/client";
import { getCurrentUserId } from "@/lib/db/user";
import type { ActionResult } from "@/types/actions";

const GENERIC_ERROR = "Something went wrong. Please try again.";

/** An error whose message is meant for the user. */
export class ActionError extends Error {}

interface RunOptions {
  // Messages for Prisma error codes the action expects.
  prismaErrors: Record<string, string>;
  // Off when the page is about to be left.
  shouldRefresh?: boolean;
}

function getErrorMessage(
  error: unknown,
  prismaErrors: Record<string, string>,
): string {
  if (error instanceof ActionError) return error.message;
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    const message = prismaErrors[error.code];
    if (message) return message;
  }
  console.error("Action failed", error);
  return GENERIC_ERROR;
}

/** Runs an action for the signed-in user, then refreshes the page's data. */
export async function runForUser<T>(
  work: (userId: string) => Promise<T>,
  { prismaErrors, shouldRefresh = true }: RunOptions,
): Promise<ActionResult<T>> {
  // Outside the try, because its redirect to /sign-in works by throwing.
  const userId = await getCurrentUserId();
  try {
    const data = await work(userId);
    if (shouldRefresh) refresh();
    return { success: true, data, error: null };
  } catch (error) {
    return {
      success: false,
      data: null,
      error: getErrorMessage(error, prismaErrors),
    };
  }
}
