import { relations } from 'drizzle-orm';
import { pgTable, text, varchar, timestamp } from 'drizzle-orm/pg-core';

import { commonSchema } from './common.schema';
import { eventToParticipant } from './event-to-participant.schema';
import { eventToTag } from './event-to-tag.schema';

export const event = pgTable('events', {
  ...commonSchema,
  title: varchar({ length: 255 }).notNull(),
  description: text().notNull(),
  location: varchar({ length: 255 }).notNull(),
  imageUrl: text().notNull(),
  startDatetime: timestamp().notNull(),      // hinzugefügt
  endDatetime: timestamp().array().$type<Date | null>(), // falls optional; sonst timestamp().optional()
});

export const eventRelations = relations(event, ({ many }) => ({
  eventToTags: many(eventToTag),
  eventToParticipants: many(eventToParticipant),
}));