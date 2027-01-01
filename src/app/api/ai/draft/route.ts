import { createAiRoute } from "@/lib/ai-route";
import { draftItem } from "@/lib/item-suggestions";
import { draftInputSchema } from "@/lib/validation/ai";

export const maxDuration = 60;

export const POST = createAiRoute(draftInputSchema, draftItem);
