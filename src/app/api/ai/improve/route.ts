import { createAiRoute } from "@/lib/ai-route";
import { improveContent } from "@/lib/item-suggestions";
import { improveInputSchema } from "@/lib/validation/ai";

export const maxDuration = 60;

export const POST = createAiRoute(improveInputSchema, improveContent);
