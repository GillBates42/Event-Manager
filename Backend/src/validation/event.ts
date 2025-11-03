import { z } from "zod";

export const eventCreateSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  location: z.string().optional(),
  startDateTime: z.string().datetime(),
  endDateTime: z.string().datetime().optional(),
  imageUrl: z.string().url().optional(),
  tagIds: z.array(z.number().int()).optional(),
  participantIds: z.array(z.number().int()).optional(),
});

export const eventUpdateSchema = eventCreateSchema.partial();

export const eventQuerySchema = z.object({
  q: z.string().optional(),
  location: z.string().optional(),
  tagId: z.coerce.number().int().optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});