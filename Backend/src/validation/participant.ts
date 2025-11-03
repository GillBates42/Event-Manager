import { z } from "zod";

export const participantCreateSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
});

export const participantUpdateSchema = participantCreateSchema.partial();