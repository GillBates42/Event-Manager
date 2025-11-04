import { relations } from 'drizzle-orm';
import { pgTable, text, timestamp, varchar } from 'drizzle-orm/pg-core';

import { commonSchema } from './common.schema';
import { eventToParticipant } from './event-to-participant.schema';
import { eventToTag } from './event-to-tag.schema';

export const event = pgTable('events', {
  ...commonSchema,
  title: varchar({ length: 255 }).notNull(),
  description: text().notNull(),
  location: varchar({ length: 255 }).notNull(),
  dateTime: timestamp().notNull(),
  imageUrl: text().notNull(),
});

export const eventRelations = relations(event, ({ many }) => ({
  eventToTags: many(eventToTag),
  eventToParticipants: many(eventToParticipant),
}));