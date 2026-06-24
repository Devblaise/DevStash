import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../src/generated/prisma/client";
import {
  collections,
  currentUser,
  items,
  itemTypes,
} from "../src/lib/mock-data";

// Seeds the demo dataset (mirrors src/lib/mock-data.ts) so the dashboard has
// real data once it's wired to the database. Idempotent — safe to re-run.
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  // Demo user
  await prisma.user.upsert({
    where: { id: currentUser.id },
    update: {
      name: currentUser.name,
      email: currentUser.email,
      image: currentUser.image,
      isPro: currentUser.isPro,
    },
    create: {
      id: currentUser.id,
      name: currentUser.name,
      email: currentUser.email,
      image: currentUser.image,
      isPro: currentUser.isPro,
    },
  });

  // System item types (userId stays null for built-ins)
  for (const type of itemTypes) {
    await prisma.itemType.upsert({
      where: { id: type.id },
      update: { name: type.name, icon: type.icon, color: type.color, isSystem: type.isSystem },
      create: {
        id: type.id,
        name: type.name,
        icon: type.icon,
        color: type.color,
        isSystem: type.isSystem,
      },
    });
  }

  // Collections
  for (const collection of collections) {
    await prisma.collection.upsert({
      where: { id: collection.id },
      update: {
        name: collection.name,
        description: collection.description,
        isFavorite: collection.isFavorite,
      },
      create: {
        id: collection.id,
        name: collection.name,
        description: collection.description,
        isFavorite: collection.isFavorite,
        userId: currentUser.id,
      },
    });
  }

  // Tags (unique per user) — collected from all item tags
  const tagNames = [...new Set(items.flatMap((item) => item.tags))];
  const tagIdByName = new Map<string, string>();
  for (const name of tagNames) {
    const tag = await prisma.tag.upsert({
      where: { userId_name: { userId: currentUser.id, name } },
      update: {},
      create: { name, userId: currentUser.id },
    });
    tagIdByName.set(name, tag.id);
  }

  // Items + their tag links
  for (const item of items) {
    const data = {
      title: item.title,
      description: item.description,
      contentType: item.contentType,
      content: item.content,
      url: item.url,
      language: item.language,
      isFavorite: item.isFavorite,
      isPinned: item.isPinned,
      typeId: item.typeId,
      collectionId: item.collectionId,
      updatedAt: new Date(item.updatedAt),
    };

    await prisma.item.upsert({
      where: { id: item.id },
      update: data,
      create: { id: item.id, userId: currentUser.id, ...data },
    });

    // Reset and recreate tag links so re-seeding stays consistent
    await prisma.itemTag.deleteMany({ where: { itemId: item.id } });
    await prisma.itemTag.createMany({
      data: item.tags.map((name) => ({
        itemId: item.id,
        tagId: tagIdByName.get(name) as string,
      })),
      skipDuplicates: true,
    });
  }

  console.log(
    `Seeded ${itemTypes.length} item types, ${collections.length} collections, ${tagNames.length} tags, and ${items.length} items.`,
  );
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
