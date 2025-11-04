import { relations } from 'drizzle-orm';
import { pgTable, primaryKey, uuid } from 'drizzle-orm/pg-core';

import { event } from './event.schema';
import { participant } from './participant.schema';

export const eventToParticipant = pgTable(
  'event_to_participants',
  {
    eventId: uuid()
      .notNull()
      .references(() => event.id, { onDelete: 'cascade' }),
    participantId: uuid()
      .notNull()
      .references(() => participant.id, { onDelete: 'cascade' }),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.eventId, t.participantId] }),
  }),
);

export const eventToParticipantRelations = relations(
  eventToParticipant,
  ({ one }) => ({
    event: one(event, {
      fields: [eventToParticipant.eventId],
      references: [event.id],
    }),
    participant: one(participant, {
      fields: [eventToParticipant.participantId],
      references: [participant.id],
    }),
  }),
);