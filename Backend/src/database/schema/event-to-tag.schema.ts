import { relations } from 'drizzle-orm';
import { pgTable, primaryKey, uuid } from 'drizzle-orm/pg-core';

import { event } from './event.schema';
import { tag } from './tag.schema';

export const eventToTag = pgTable(
  'event_to_tags',
  {
    eventId: uuid()
      .notNull()
      .references(() => event.id, { onDelete: 'cascade' }),
    tagId: uuid()
      .notNull()
      .references(() => tag.id, { onDelete: 'cascade' }),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.eventId, t.tagId] }),
  }),
);

export const eventToTagRelations = relations(eventToTag, ({ one }) => ({
  event: one(event, {
    fields: [eventToTag.eventId],
    references: [event.id],
  }),
  tag: one(tag, {
    fields: [eventToTag.tagId],
    references: [tag.id],
  }),
}));