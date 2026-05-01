-- Create dedicated favorites relation so favorites are independent of watch status
CREATE TABLE "user_media_favorites" (
    "user_id" TEXT NOT NULL,
    "media_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "user_media_favorites_pkey" PRIMARY KEY ("user_id","media_id")
);

CREATE INDEX "user_media_favorites_user_id_idx" ON "user_media_favorites"("user_id");

ALTER TABLE "user_media_favorites"
ADD CONSTRAINT "user_media_favorites_user_id_media_id_fkey"
FOREIGN KEY ("user_id","media_id") REFERENCES "user_media"("user_id","media_id")
ON DELETE CASCADE ON UPDATE CASCADE;

-- Backfill previous favorite status rows into the favorites table
INSERT INTO "user_media_favorites" ("user_id", "media_id")
SELECT "user_id", "media_id"
FROM "user_media"
WHERE "status"::text = 'favorite'
ON CONFLICT ("user_id", "media_id") DO NOTHING;

-- Remove "favorite" from WatchStatus enum
CREATE TYPE "WatchStatus_new" AS ENUM ('watching', 'completed', 'watchlist', 'dropped', 'on_hold');

ALTER TABLE "user_media"
ALTER COLUMN "status" TYPE "WatchStatus_new"
USING (
  CASE
    WHEN "status"::text = 'favorite' THEN 'watchlist'
    ELSE "status"::text
  END
)::"WatchStatus_new";

DROP TYPE "WatchStatus";
ALTER TYPE "WatchStatus_new" RENAME TO "WatchStatus";
