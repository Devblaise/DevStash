import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";

import { syncCurrentUser } from "@/lib/db/billing";

/** Where Stripe's payment and billing pages send people back to. */
export async function GET(request: NextRequest) {
  await syncCurrentUser();
  const isFromCheckout = request.nextUrl.searchParams.get("from") === "checkout";
  redirect(isFromCheckout ? "/profile?upgraded=1" : "/profile");
}
