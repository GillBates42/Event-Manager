-- Junction tables zuerst löschen, dann neu anlegen (falls du das File direkt anpasst)
DROP TABLE IF EXISTS "event_participants" CASCADE;
DROP TABLE IF EXISTS "event_tags" CASCADE;
DROP TABLE IF EXISTS "events" CASCADE;
DROP TABLE IF EXISTS "participants" CASCADE;
DROP TABLE IF EXISTS "tags" CASCADE;

CREATE TABLE IF NOT EXISTS "events" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "title" varchar(255) NOT NULL,
  "description" text,
  "location" varchar(255),
  "start_datetime" timestamp NOT NULL,
  "end_datetime" timestamp,
  "image_url" text,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "participants" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "name" varchar(255) NOT NULL,
  "email" varchar(255) NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "tags" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "name" varchar(255) NOT NULL,
  "color" varchar(64) NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "participants_email_unique" ON "participants" USING btree ("email");
CREATE UNIQUE INDEX IF NOT EXISTS "tags_name_unique" ON "tags" USING btree ("name");

CREATE TABLE IF NOT EXISTS "event_participants" (
  "event_id" uuid NOT NULL,
  "participant_id" uuid NOT NULL,
  CONSTRAINT "event_participants_pk" PRIMARY KEY("event_id","participant_id"),
  CONSTRAINT "event_participants_event_id_events_id_fk"
    FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE cascade,
  CONSTRAINT "event_participants_participant_id_participants_id_fk"
    FOREIGN KEY ("participant_id") REFERENCES "public"."participants"("id") ON DELETE cascade
);

CREATE TABLE IF NOT EXISTS "event_tags" (
  "event_id" uuid NOT NULL,
  "tag_id" uuid NOT NULL,
  CONSTRAINT "event_tags_pk" PRIMARY KEY("event_id","tag_id"),
  CONSTRAINT "event_tags_event_id_events_id_fk"
    FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE cascade,
  CONSTRAINT "event_tags_tag_id_tags_id_fk"
    FOREIGN KEY ("tag_id") REFERENCES "public"."tags"("id") ON DELETE cascade
);