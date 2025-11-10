import { relations } from 'drizzle-orm';
import { pgTable, varchar } from 'drizzle-orm/pg-core';

import { commonSchema } from './common.schema';
import { eventToParticipant } from './event-to-participant.schema';

export const participant = pgTable(
  'participants',
  {
    ...commonSchema,
    name: varchar({ length: 255 }).notNull(),
  },
);

export const participantRelations = relations(participant, ({ many }) => ({
  eventToParticipants: many(eventToParticipant),
}));