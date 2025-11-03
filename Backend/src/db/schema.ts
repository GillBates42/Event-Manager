import { pgTable, serial, varchar, text, timestamp, integer, uniqueIndex, primaryKey } from "drizzle-orm/pg-core";

export const events = pgTable("events", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  location: varchar("location", { length: 255 }),
  startDateTime: timestamp("start_datetime", { withTimezone: false }).notNull(),
  endDateTime: timestamp("end_datetime", { withTimezone: false }),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at", { withTimezone: false }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: false }).defaultNow().notNull(),
});

export const tags = pgTable("tags", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  color: varchar("color", { length: 64 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: false }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: false }).defaultNow().notNull(),
}, (t) => ({
  nameIdx: uniqueIndex("tags_name_unique").on(t.name),
}));

export const participants = pgTable("participants", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: false }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: false }).defaultNow().notNull(),
}, (t) => ({
  emailIdx: uniqueIndex("participants_email_unique").on(t.email),
}));

export const eventTags = pgTable("event_tags", {
  eventId: integer("event_id").notNull().references(() => events.id, { onDelete: "cascade" }),
  tagId: integer("tag_id").notNull().references(() => tags.id, { onDelete: "cascade" }),
}, (t) => ({
  pk: primaryKey({ columns: [t.eventId, t.tagId], name: "event_tags_pk" }),
}));

export const eventParticipants = pgTable("event_participants", {
  eventId: integer("event_id").notNull().references(() => events.id, { onDelete: "cascade" }),
  participantId: integer("participant_id").notNull().references(() => participants.id, { onDelete: "cascade" }),
}, (t) => ({
  pk: primaryKey({ columns: [t.eventId, t.participantId], name: "event_participants_pk" }),
}));