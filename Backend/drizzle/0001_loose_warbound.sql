-- Clean migration ensuring constraints/PKs without duplicate statements

-- Drop legacy indexes if they exist
DROP INDEX IF EXISTS "participants_email_unique";
DROP INDEX IF EXISTS "tags_name_unique";

-- Remove old PK constraint names if they exist
ALTER TABLE "event_participants" DROP CONSTRAINT IF EXISTS "event_participants_pk";
ALTER TABLE "event_tags" DROP CONSTRAINT IF EXISTS "event_tags_pk";

-- Ensure composite PKs exist with stable names
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'event_participants_event_id_participant_id_pk'
      AND conrelid = 'event_participants'::regclass
  ) THEN
    ALTER TABLE "event_participants" ADD CONSTRAINT "event_participants_event_id_participant_id_pk" PRIMARY KEY("event_id","participant_id");
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'event_tags_event_id_tag_id_pk'
      AND conrelid = 'event_tags'::regclass
  ) THEN
    ALTER TABLE "event_tags" ADD CONSTRAINT "event_tags_event_id_tag_id_pk" PRIMARY KEY("event_id","tag_id");
  END IF;
END $$;

-- Recreate unique constraint on tags.name robustly
ALTER TABLE "tags" DROP CONSTRAINT IF EXISTS "tags_name_unique";
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'tags_name_unique'
      AND conrelid = 'tags'::regclass
  ) THEN
    ALTER TABLE "tags" ADD CONSTRAINT "tags_name_unique" UNIQUE("name");
  END IF;
END $$;
