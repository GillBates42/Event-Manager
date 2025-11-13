DROP INDEX IF EXISTS "participants_email_unique";--> statement-breakpointDROP INDEX IF EXISTS "participants_email_unique";--> statement-breakpoint

-- Robust handling for unique on tags.name across environments:-- Robust handling for unique on tags.name across environments:

-- 1) If a UNIQUE constraint exists, drop it (this also drops its backing index)-- 1) If a UNIQUE constraint exists, drop it (this also drops its backing index)

ALTER TABLE "tags" DROP CONSTRAINT IF EXISTS "tags_name_unique";--> statement-breakpointALTER TABLE "tags" DROP CONSTRAINT IF EXISTS "tags_name_unique";--> statement-breakpoint

-- 2) If there is an older standalone unique index (not attached to a constraint), drop it as well-- 2) If there is an older standalone unique index (not attached to a constraint), drop it as well

DROP INDEX IF EXISTS "tags_name_unique";--> statement-breakpointDROP INDEX IF EXISTS "tags_name_unique";--> statement-breakpoint

ALTER TABLE "event_participants" DROP CONSTRAINT IF EXISTS "event_participants_pk";--> statement-breakpointALTER TABLE "event_participants" DROP CONSTRAINT IF EXISTS "event_participants_pk";--> statement-breakpoint

ALTER TABLE "event_tags" DROP CONSTRAINT IF EXISTS "event_tags_pk";--> statement-breakpointALTER TABLE "event_tags" DROP CONSTRAINT IF EXISTS "event_tags_pk";--> statement-breakpoint

ALTER TABLE "event_participants" ALTER COLUMN "event_id" SET DATA TYPE uuid;--> statement-breakpointALTER TABLE "event_participants" ALTER COLUMN "event_id" SET DATA TYPE uuid;--> statement-breakpoint

ALTER TABLE "event_participants" ALTER COLUMN "participant_id" SET DATA TYPE uuid;--> statement-breakpointALTER TABLE "event_participants" ALTER COLUMN "participant_id" SET DATA TYPE uuid;--> statement-breakpoint

ALTER TABLE "event_tags" ALTER COLUMN "event_id" SET DATA TYPE uuid;--> statement-breakpointALTER TABLE "event_tags" ALTER COLUMN "event_id" SET DATA TYPE uuid;--> statement-breakpoint

ALTER TABLE "event_tags" ALTER COLUMN "tag_id" SET DATA TYPE uuid;--> statement-breakpointALTER TABLE "event_tags" ALTER COLUMN "tag_id" SET DATA TYPE uuid;--> statement-breakpoint

ALTER TABLE "events" ALTER COLUMN "id" SET DATA TYPE uuid;--> statement-breakpointALTER TABLE "events" ALTER COLUMN "id" SET DATA TYPE uuid;--> statement-breakpoint

ALTER TABLE "events" ALTER COLUMN "id" SET DEFAULT gen_random_uuid();--> statement-breakpointALTER TABLE "events" ALTER COLUMN "id" SET DEFAULT gen_random_uuid();--> statement-breakpoint

ALTER TABLE "events" ALTER COLUMN "description" SET NOT NULL;--> statement-breakpointALTER TABLE "events" ALTER COLUMN "description" SET NOT NULL;--> statement-breakpoint

ALTER TABLE "events" ALTER COLUMN "location" SET NOT NULL;--> statement-breakpointALTER TABLE "events" ALTER COLUMN "location" SET NOT NULL;--> statement-breakpoint

ALTER TABLE "events" ALTER COLUMN "created_at" DROP NOT NULL;--> statement-breakpointALTER TABLE "events" ALTER COLUMN "created_at" DROP NOT NULL;--> statement-breakpoint

ALTER TABLE "events" ALTER COLUMN "updated_at" DROP NOT NULL;--> statement-breakpointALTER TABLE "events" ALTER COLUMN "updated_at" DROP NOT NULL;--> statement-breakpoint

ALTER TABLE "participants" ALTER COLUMN "id" SET DATA TYPE uuid;--> statement-breakpointALTER TABLE "participants" ALTER COLUMN "id" SET DATA TYPE uuid;--> statement-breakpoint

ALTER TABLE "participants" ALTER COLUMN "id" SET DEFAULT gen_random_uuid();--> statement-breakpointALTER TABLE "participants" ALTER COLUMN "id" SET DEFAULT gen_random_uuid();--> statement-breakpoint

ALTER TABLE "participants" ALTER COLUMN "created_at" DROP NOT NULL;--> statement-breakpointALTER TABLE "participants" ALTER COLUMN "created_at" DROP NOT NULL;--> statement-breakpoint

ALTER TABLE "participants" ALTER COLUMN "updated_at" DROP NOT NULL;--> statement-breakpointALTER TABLE "participants" ALTER COLUMN "updated_at" DROP NOT NULL;--> statement-breakpoint

ALTER TABLE "tags" ALTER COLUMN "id" SET DATA TYPE uuid;--> statement-breakpointALTER TABLE "tags" ALTER COLUMN "id" SET DATA TYPE uuid;--> statement-breakpoint

ALTER TABLE "tags" ALTER COLUMN "id" SET DEFAULT gen_random_uuid();--> statement-breakpointALTER TABLE "tags" ALTER COLUMN "id" SET DEFAULT gen_random_uuid();--> statement-breakpoint

ALTER TABLE "tags" ALTER COLUMN "created_at" DROP NOT NULL;--> statement-breakpointALTER TABLE "tags" ALTER COLUMN "created_at" DROP NOT NULL;--> statement-breakpoint

ALTER TABLE "tags" ALTER COLUMN "updated_at" DROP NOT NULL;--> statement-breakpointALTER TABLE "tags" ALTER COLUMN "updated_at" DROP NOT NULL;--> statement-breakpoint

DO $$ BEGINDO $$ BEGIN

  IF NOT EXISTS (	IF NOT EXISTS (

    SELECT 1 FROM pg_constraint		SELECT 1 FROM pg_constraint

    WHERE conname = 'event_participants_event_id_participant_id_pk'		WHERE conname = 'event_participants_event_id_participant_id_pk'

      AND conrelid = 'event_participants'::regclass			AND conrelid = 'event_participants'::regclass

  ) THEN	) THEN

    ALTER TABLE "event_participants" ADD CONSTRAINT "event_participants_event_id_participant_id_pk" PRIMARY KEY("event_id","participant_id");		ALTER TABLE "event_participants" ADD CONSTRAINT "event_participants_event_id_participant_id_pk" PRIMARY KEY("event_id","participant_id");

  END IF;	END IF;

END $$;--> statement-breakpointEND $$;--> statement-breakpoint

DO $$ BEGINDO $$ BEGIN

  IF NOT EXISTS (	IF NOT EXISTS (

    SELECT 1 FROM pg_constraint		SELECT 1 FROM pg_constraint

    WHERE conname = 'event_tags_event_id_tag_id_pk'		WHERE conname = 'event_tags_event_id_tag_id_pk'

      AND conrelid = 'event_tags'::regclass			AND conrelid = 'event_tags'::regclass

  ) THEN	) THEN

    ALTER TABLE "event_tags" ADD CONSTRAINT "event_tags_event_id_tag_id_pk" PRIMARY KEY("event_id","tag_id");		ALTER TABLE "event_tags" ADD CONSTRAINT "event_tags_event_id_tag_id_pk" PRIMARY KEY("event_id","tag_id");

  END IF;	END IF;

END $$;--> statement-breakpointEND $$;--> statement-breakpoint

ALTER TABLE "events" DROP COLUMN IF EXISTS "end_datetime";--> statement-breakpointALTER TABLE "events" DROP COLUMN IF EXISTS "end_datetime";--> statement-breakpoint

ALTER TABLE "events" DROP COLUMN IF EXISTS "image_url";--> statement-breakpointALTER TABLE "events" DROP COLUMN IF EXISTS "image_url";--> statement-breakpoint

ALTER TABLE "participants" DROP COLUMN IF EXISTS "email";--> statement-breakpointALTER TABLE "participants" DROP COLUMN IF EXISTS "email";--> statement-breakpoint

DO $$ BEGINALTER TABLE "tags" ADD CONSTRAINT "tags_name_unique" UNIQUE("name");
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'tags_name_unique'
      AND conrelid = 'tags'::regclass
  ) THEN
    ALTER TABLE "tags" ADD CONSTRAINT "tags_name_unique" UNIQUE("name");
  END IF;
END $$;--> statement-breakpoint
