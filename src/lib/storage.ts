import "server-only";

import {
  CopyObjectCommand,
  DeleteObjectsCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const BUCKET = "devstash-uploads";
const UPLOAD_LINK_SECONDS = 10 * 60;
const DAY_SECONDS = 24 * 60 * 60;

// Upload links only reach files under pending/. The user's id is part of every
// name, so nobody can use or replace another user's files.
export const getPendingPrefix = (userId: string) => `pending/${userId}/`;
export const getFilesPrefix = (userId: string) => `files/${userId}/`;

let client: S3Client | undefined;

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set — check your .env file.`);
  return value;
}

// Created on first use, so the app builds without the storage settings.
function getClient(): S3Client {
  client ??= new S3Client({
    endpoint: requireEnv("AWS_ENDPOINT_URL_S3"),
    region: requireEnv("AWS_REGION"),
    // Given here because the host may set an AWS session token of its own,
    // which the SDK would otherwise send along with these keys.
    credentials: {
      accessKeyId: requireEnv("AWS_ACCESS_KEY_ID"),
      secretAccessKey: requireEnv("AWS_SECRET_ACCESS_KEY"),
    },
    forcePathStyle: true,
    // Otherwise upload links contain the checksum of an empty file.
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });
  return client;
}

/** A link that accepts one file of exactly this type and size. */
export function getUploadUrl(
  key: string,
  type: string,
  size: number,
): Promise<string> {
  return getSignedUrl(
    getClient(),
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      ContentType: type,
      ContentLength: size,
    }),
    {
      expiresIn: UPLOAD_LINK_SECONDS,
      signableHeaders: new Set(["content-type", "content-length"]),
    },
  );
}

// Signed as if at midnight, so a link stays the same all day and browsers can
// reuse the image they have. It works for one more day after that.
function getDailyUrl(command: GetObjectCommand): Promise<string> {
  const now = Date.now();
  return getSignedUrl(getClient(), command, {
    signingDate: new Date(now - (now % (DAY_SECONDS * 1000))),
    expiresIn: 2 * DAY_SECONDS,
  });
}

/** A link that shows the file. Anyone who has it can use it. */
export function getViewUrl(key: string): Promise<string> {
  return getDailyUrl(
    new GetObjectCommand({
      Bucket: BUCKET,
      Key: key,
      ResponseCacheControl: `private, max-age=${DAY_SECONDS}, immutable`,
    }),
  );
}

/** A link that saves the file under the given name. */
export function getDownloadUrl(key: string, fileName: string): Promise<string> {
  // encodeURIComponent() leaves these, but the header doesn't allow them.
  const encoded = encodeURIComponent(fileName.toWellFormed()).replace(
    /['()*]/g,
    (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`,
  );
  return getDailyUrl(
    new GetObjectCommand({
      Bucket: BUCKET,
      Key: key,
      ResponseContentDisposition: `attachment; filename*=UTF-8''${encoded}`,
    }),
  );
}

export async function copyFile(from: string, to: string): Promise<void> {
  await getClient().send(
    new CopyObjectCommand({
      Bucket: BUCKET,
      CopySource: `${BUCKET}/${from}`,
      Key: to,
    }),
  );
}

export interface FileStart {
  type: string | undefined;
  size: number;
  bytes: Uint8Array;
}

/** The file's type and size as stored, and its first bytes. */
export async function readFileStart(
  key: string,
  length: number,
): Promise<FileStart> {
  const file = await getClient().send(
    new GetObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Range: `bytes=0-${length - 1}`,
    }),
  );
  return {
    type: file.ContentType,
    // "bytes 0-11/2048": the whole size comes last.
    size: Number(file.ContentRange?.split("/")[1]),
    bytes: (await file.Body?.transformToByteArray()) ?? new Uint8Array(),
  };
}

/**
 * Deletes files, and only logs a failure: the item is already gone, so there is
 * nothing the user could try again.
 */
export async function deleteFiles(keys: string[]): Promise<void> {
  if (keys.length === 0) return;
  try {
    const { Errors } = await getClient().send(
      new DeleteObjectsCommand({
        Bucket: BUCKET,
        Delete: { Objects: keys.map((Key) => ({ Key })) },
      }),
    );
    if (Errors?.length) console.error("Files not deleted:", Errors);
  } catch (error) {
    console.error("Files not deleted:", keys, error);
  }
}

/** Deletes every file whose name starts with the prefix, or only older ones. */
export async function deleteFilesUnder(
  prefix: string,
  before?: Date,
): Promise<void> {
  try {
    let token: string | undefined;
    do {
      const page = await getClient().send(
        new ListObjectsV2Command({
          Bucket: BUCKET,
          Prefix: prefix,
          ContinuationToken: token,
        }),
      );
      const keys = (page.Contents ?? [])
        .filter(
          ({ LastModified }) =>
            !before || (LastModified !== undefined && LastModified < before),
        )
        .flatMap(({ Key }) => Key ?? []);
      await deleteFiles(keys);
      token = page.NextContinuationToken;
    } while (token);
  } catch (error) {
    console.error("Files not deleted:", prefix, error);
  }
}

export async function deleteUserFiles(userId: string): Promise<void> {
  await Promise.all([
    deleteFilesUnder(getPendingPrefix(userId)),
    deleteFilesUnder(getFilesPrefix(userId)),
  ]);
}
