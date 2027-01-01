import { createAiRoute } from "@/lib/ai-route";
import { suggestDetails } from "@/lib/item-suggestions";
import { detailsInputSchema } from "@/lib/validation/ai";

export const maxDuration = 60;

export const POST = createAiRoute(detailsInputSchema, suggestDetails);
