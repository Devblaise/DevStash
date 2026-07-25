import { prisma } from "@/lib/prisma";

// Single swap point for authentication. Until Auth.js lands there is no session,
// so every query is scoped to the seeded demo user.
const DEMO_USER_EMAIL = "demo@devstash.dev";

export async function getCurrentUserId(): Promise<string> {
  const user = await prisma.user.findUnique({
    where: { email: DEMO_USER_EMAIL },
    select: { id: true },
  });

  if (!user) {
    throw new Error(
      `Demo user ${DEMO_USER_EMAIL} not found — run \`npx prisma db seed\`.`,
    );
  }

  return user.id;
}
