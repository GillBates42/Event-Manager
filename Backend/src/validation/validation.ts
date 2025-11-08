import { createInsertSchema, createSelectSchema } from 'drizzle-zod';
import { z } from 'zod';

import { event } from '../database/schema/event.schema';
import { tag } from '../database/schema/tag.schema';
import { participant } from '../database/schema/participant.schema';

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
  imageUrl: z.string().url(),
  startDatetime: z.coerce.date(),                  // neu
  endDatetime: z.coerce.date().optional(),         // neu (optional)
})
  .pick({
    title: true,
    description: true,
    location: true,
    imageUrl: true,
    startDatetime: true,          // neu
    endDatetime: true,            // neu
  })
  .extend({
    // Tags sind optional und können als Array von Objekten angegeben werden
    // Jedes Tag-Objekt muss entweder eine ID (existierendes Tag) oder einen Namen (neues Tag) haben
    tags: z
      .array(
        z
          .object({
            id: z.string().uuid().optional(),
            name: z.string().min(1).max(255).optional(),
            color: z.string().min(1).max(64).optional(),
          })
          .refine((data) => data.id ?? data.name, {
            message: 'At least one of id or name must be provided',
          }),
      )
      .optional(),
    // Participants sind optional und können als Array von Objekten angegeben werden  
    // Jedes Participant-Objekt muss entweder eine ID (existierender Participant) oder Email (neuer Participant) haben
    participants: z
      .array(
        z
          .object({
            id: z.string().uuid().optional(),
            email: z.string().email().max(255).optional(),
            name: z.string().min(1).max(255).optional(),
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
  imageUrl: z.string().url(),
  startDatetime: z.coerce.date().optional(),   // beim Update optional
  endDatetime: z.coerce.date().optional(),
})
  .pick({
    title: true,
    description: true,
    location: true,
    imageUrl: true,
    startDatetime: true,
    endDatetime: true,
  })
  .extend({
    // Tags sind optional und können als Array von Objekten angegeben werden
    // Jedes Tag-Objekt muss entweder eine ID (existierendes Tag) oder einen Namen (neues Tag) haben
    tags: z
      .array(
        z
          .object({
            id: z.string().uuid().optional(),
            name: z.string().min(1).max(255).optional(),
            color: z.string().min(1).max(64).optional(),
          })
          .refine((data) => data.id ?? data.name, {
            message: 'At least one of id or name must be provided',
          }),
      )
      .optional(),
    // Participants sind optional und können als Array von Objekten angegeben werden  
    // Jedes Participant-Objekt muss entweder eine ID (existierender Participant) oder Email (neuer Participant) haben
    participants: z
      .array(
        z
          .object({
            id: z.string().uuid().optional(),
            email: z.string().email().max(255).optional(),
            name: z.string().min(1).max(255).optional(),
          })
          .refine((data) => data.id ?? data.email, {
            message: 'At least one of id or email must be provided for participant',
          }),
      )
      .optional(),
  });

// Tag Schemas
export const selectTagZodSchema = createSelectSchema(tag);

/**
 * Create Tag Schema - Für das Erstellen eines neuen Tags
 */
export const createTagZodSchema = createInsertSchema(tag, {
  name: z.string().min(1).max(255),
  color: z.string().min(1).max(64),
}).pick({
  name: true,
  color: true,
});

/**
 * Update Tag Schema - Für das Aktualisieren eines Tags
 */
export const updateTagZodSchema = createInsertSchema(tag, {
  name: z.string().min(1).max(255).optional(),
  color: z.string().min(1).max(64).optional(),
})
  .pick({
    name: true,
    color: true,
  })

// Participant Schemas
export const selectParticipantZodSchema = createSelectSchema(participant);

/**
 * Create Participant Schema - Für das Erstellen eines neuen Participants
 */
export const createParticipantZodSchema = createInsertSchema(participant, {
  name: z.string().min(1).max(255),
  email: z.string().email().max(255),
}).pick({
  name: true,
  email: true,
});

/**
 * Update Participant Schema - Für das Aktualisieren eines Participants
 */
export const updateParticipantZodSchema = createInsertSchema(participant, {
  name: z.string().min(1).max(255).optional(),
  email: z.string().email().max(255).optional(),
})
  .pick({
    name: true,
    email: true,
  })

export type Event = z.infer<typeof selectEventZodSchema>;
export type CreateEvent = z.infer<typeof createEventZodSchema>;
export type UpdateEvent = z.infer<typeof updateEventZodSchema>;

export type Tag = z.infer<typeof selectTagZodSchema>;
export type CreateTag = z.infer<typeof createTagZodSchema>;
export type UpdateTag = z.infer<typeof updateTagZodSchema>;

export type Participant = z.infer<typeof selectParticipantZodSchema>;
export type CreateParticipant = z.infer<typeof createParticipantZodSchema>;
export type UpdateParticipant = z.infer<typeof updateParticipantZodSchema>;