import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "better-auth/crypto";

import { PrismaClient } from "../src/generated/prisma/client";
import {
  collections,
  DEMO_PASSWORD,
  demoUser,
  items,
  systemItemTypes,
  type SeedItem,
} from "./seed-data";

// Seeds the demo dataset. Idempotent: the demo user's items, collections and
// tags are cleared first, so re-running leaves no stale rows behind.
// Run with: npx prisma db seed
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

function dateDaysAgo(days: number): Date {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

// Matched on email rather than id so an existing demo row is reused instead of
// colliding with the unique email constraint. Returns the row's actual id.
async function upsertDemoUser(): Promise<string> {
  const data = { ...demoUser, emailVerified: true };
  const user = await prisma.user.upsert({
    where: { email: demoUser.email },
    update: data,
    create: data,
    select: { id: true },
  });
  return user.id;
}

// Better Auth keeps the password on a "credential" account whose accountId is
// the user's own id, hashed with its default scrypt.
async function upsertDemoCredentials(userId: string) {
  const password = await hashPassword(DEMO_PASSWORD);
  await prisma.account.upsert({
    where: { providerId_accountId: { providerId: "credential", accountId: userId } },
    update: { password },
    create: { providerId: "credential", accountId: userId, userId, password },
  });
}

// System types are shared (userId null) and keep stable ids, so they are
// upserted rather than deleted — items reference them via a restricted FK.
async function upsertSystemItemTypes() {
  for (const { id, ...fields } of systemItemTypes) {
    await prisma.itemType.upsert({
      where: { id },
      update: { ...fields, isSystem: true },
      create: { id, ...fields, isSystem: true },
    });
  }
}

// Deleting items cascades to ItemTag; scoped to the demo user so any other
// data in the database is left untouched.
async function resetDemoData(userId: string) {
  await prisma.item.deleteMany({ where: { userId } });
  await prisma.collection.deleteMany({ where: { userId } });
  await prisma.tag.deleteMany({ where: { userId } });
}

async function createCollections(userId: string) {
  await prisma.collection.createMany({
    data: collections.map((collection) => ({ ...collection, userId })),
  });
}

// Tags are unique per user; returns a name -> id lookup for linking items.
async function createTags(userId: string): Promise<Map<string, string>> {
  const names = [...new Set(items.flatMap((item) => item.tags))].sort();
  await prisma.tag.createMany({
    data: names.map((name) => ({ name, userId })),
  });

  const created = await prisma.tag.findMany({
    where: { userId },
    select: { id: true, name: true },
  });
  return new Map(created.map((tag) => [tag.name, tag.id]));
}

function requireTagId(tagIds: Map<string, string>, name: string): string {
  const id = tagIds.get(name);
  if (!id) throw new Error(`Tag "${name}" was not created — check the seed data.`);
  return id;
}

// Maps a SeedItem onto a Prisma create payload: strips the seed-only fields
// (`tags`, `daysAgo`) and turns them into tag links and real timestamps.
function itemRecord(item: SeedItem, userId: string, tagIds: Map<string, string>) {
  const { tags, daysAgo, ...fields } = item;
  const timestamp = dateDaysAgo(daysAgo);
  return {
    ...fields,
    userId,
    createdAt: timestamp,
    updatedAt: timestamp,
    tags: { create: tags.map((name) => ({ tagId: requireTagId(tagIds, name) })) },
  };
}

async function createItems(userId: string, tagIds: Map<string, string>) {
  for (const item of items) {
    await prisma.item.create({ data: itemRecord(item, userId, tagIds) });
  }
}

// The demo password is public, so the account must never exist in production.
function assertNotProduction() {
  if (
    process.env.NODE_ENV === "production" ||
    process.env.VERCEL_ENV === "production"
  ) {
    throw new Error("Refusing to seed the demo account in production.");
  }
}

async function main() {
  assertNotProduction();

  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set — check your .env file.");
  }

  const userId = await upsertDemoUser();
  await upsertDemoCredentials(userId);
  await upsertSystemItemTypes();
  await resetDemoData(userId);
  await createCollections(userId);
  const tagIds = await createTags(userId);
  await createItems(userId, tagIds);

  console.log(
    `Seeded ${systemItemTypes.length} item types, ${collections.length} collections, ` +
      `${tagIds.size} tags and ${items.length} items for ${demoUser.email}.`,
  );
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
