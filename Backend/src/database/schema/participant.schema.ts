import { relations } from 'drizzle-orm';
import { pgTable, unique, uuid, varchar } from 'drizzle-orm/pg-core';

import { commonSchema } from './common.schema';
import { eventToParticipant } from './event-to-participant.schema';

export const participant = pgTable(
  'participants',
  {
    ...commonSchema,
    name: varchar({ length: 255 }).notNull(),
    email: varchar({ length: 255 }).notNull(),
  },
  (table) => ({
    emailUnique: unique().on(table.email),
  }),
);

export const participantRelations = relations(participant, ({ many }) => ({
  eventToParticipants: many(eventToParticipant),
}));