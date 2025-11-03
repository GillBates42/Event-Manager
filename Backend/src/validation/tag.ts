import { z } from "zod";

export const tagCreateSchema = z.object({
  name: z.string().min(1),
  color: z.string().min(1),
});

export const tagUpdateSchema = tagCreateSchema.partial();