import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../src/generated/prisma/client";

// Standalone connectivity check: counts every table and fetches a few items
// with their relations to confirm the database and schema work end to end.
// Run with: npm run db:test
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set — check your .env file.");
  }

  console.log("Connecting to the database…");

  const [users, itemTypes, collections, tags, items, itemTags] =
    await Promise.all([
      prisma.user.count(),
      prisma.itemType.count(),
      prisma.collection.count(),
      prisma.tag.count(),
      prisma.item.count(),
      prisma.itemTag.count(),
    ]);

  console.log("Row counts:", {
    users,
    itemTypes,
    collections,
    tags,
    items,
    itemTags,
  });

  // Exercise the relations (item -> type, collection, tags).
  const recent = await prisma.item.findMany({
    take: 3,
    orderBy: { updatedAt: "desc" },
    include: {
      type: true,
      collection: true,
      tags: { include: { tag: true } },
    },
  });

  console.log("\nMost recent items:");
  for (const item of recent) {
    const tagList = item.tags.map((link) => `#${link.tag.name}`).join(" ");
    console.log(
      `- [${item.type.name}] ${item.title} ` +
        `(${item.collection?.name ?? "no collection"}) ${tagList}`.trimEnd(),
    );
  }

  console.log("\n✅ Database connection OK.");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error("\n❌ Database test failed:");
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
