import { createInsertSchema, createSelectSchema } from 'drizzle-zod';
import { z } from 'zod';

import { event } from '../database/schema/event.schema';

export const selectEventZodSchema = createSelectSchema(event);
/**
 * Create Event Schema - Definiert die Validierung für das Erstellen eines neuen Events
 * .pick() wählt nur die Felder aus, die vom User angegeben werden müssen
 * .extend() fügt zusätzliche Felder für Relations hinzu (Tags und Participants)
 */

export const createEventZodSchema = createInsertSchema(event, {
  title: z.string().min(1).max(255),
  description: z.string().min(1),
  location: z.string().min(1).max(255),
  dateTime: z.string().datetime(),
  imageUrl: z.string().url(),
})
  .pick({
    title: true,
    description: true,
    location: true,
    dateTime: true,
    imageUrl: true,
  })
  .extend({
    // Tags sind optional und können als Array von Objekten angegeben werden
    // Jedes Tag-Objekt muss entweder eine ID (existierendes Tag) oder einen Namen (neues Tag) haben
    tags: z
      .array(
        z
          .object({
            id: z.string().uuid().optional(),
            name: z.string().min(1).optional(),
            color: z.string().min(1).max(64).optional(),
          })
          .refine((data) => data.id ?? data.name, {
            message: 'At least one of id or name must be provided',
          }),
      )
      .optional(),
    // Participants sind optional und können als Array von Objekten angegeben werden  
    // Jedes Participant-Objekt muss entweder eine ID (existierender Participant) oder Email (neuer Participant) haben
    participantIds: z
      .array(
        z
          .object({
            id: z.string().uuid().optional(),
            email: z.string().email().optional(),
            name: z.string().min(1).optional(),
          })
          .refine((data) => data.id ?? data.email, {
            message: 'At least one of id or email must be provided for participant',
          }),
      )
      .optional(),
  })

export const updateEventZodSchema = createInsertSchema(event, {
  title: z.string().min(1).max(255),
  description: z.string().min(1),
  location: z.string().min(1).max(255),
  dateTime: z.string().datetime(),
  imageUrl: z.string().url(),
})
  .pick({
    title: true,
    description: true,
    location: true,
    dateTime: true,
    imageUrl: true,
  })
  .extend({
    // Tags sind optional und können als Array von Objekten angegeben werden
    // Jedes Tag-Objekt muss entweder eine ID (existierendes Tag) oder einen Namen (neues Tag) haben
    tags: z
      .array(
        z
          .object({
            id: z.string().uuid().optional(),
            name: z.string().min(1).optional(),
            color: z.string().min(1).max(64).optional(),
          })
          .refine((data) => data.id ?? data.name, {
            message: 'At least one of id or name must be provided',
          }),
      )
      .optional(),
    // Participants sind optional und können als Array von Objekten angegeben werden  
    // Jedes Participant-Objekt muss entweder eine ID (existierender Participant) oder Email (neuer Participant) haben
    participantIds: z
      .array(
        z
          .object({
            id: z.string().uuid().optional(),
            email: z.string().email().optional(),
            name: z.string().min(1).optional(),
          })
          .refine((data) => data.id ?? data.email, {
            message: 'At least one of id or email must be provided for participant',
          }),
      )
      .optional(),
  });

export type Event = z.infer<typeof selectEventZodSchema>;
export type CreateEvent = z.infer<typeof createEventZodSchema>;
export type UpdateEvent = z.infer<typeof updateEventZodSchema>;
