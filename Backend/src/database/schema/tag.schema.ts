import { relations } from 'drizzle-orm';
import { pgTable, unique, varchar } from 'drizzle-orm/pg-core';

import { commonSchema } from './common.schema';
import { eventToTag } from './event-to-tag.schema';

export const tag = pgTable(
  'tags',
  {
    ...commonSchema,
    name: varchar({ length: 255 }).notNull(),
    color: varchar({ length: 64 }).notNull(),
  },
  (table) => ({
    nameUnique: unique().on(table.name),
  }),
);

export const tagRelations = relations(tag, ({ many }) => ({
  eventToTags: many(eventToTag),
}));
