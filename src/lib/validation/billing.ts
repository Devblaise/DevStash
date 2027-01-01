import { z } from "zod";

export const billingIntervalSchema = z.enum(["monthly", "yearly"]);
