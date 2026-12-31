import { z } from "zod";

/** The `?page=` value. Anything that isn't a page number means the first page. */
export const pageSchema = z.coerce.number().int().min(1).catch(1);
