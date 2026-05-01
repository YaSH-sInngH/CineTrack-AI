-- CreateEnum
CREATE TYPE "MediaType" AS ENUM ('movie', 'tv', 'anime');

-- CreateEnum
CREATE TYPE "WatchStatus" AS ENUM ('watching', 'completed', 'watchlist', 'dropped', 'on_hold', 'favorite');

-- CreateEnum
CREATE TYPE "MessageRole" AS ENUM ('user', 'assistant');

-- CreateEnum
CREATE TYPE "MemoryType" AS ENUM ('taste', 'summary', 'conversation', 'preference');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_preferences" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "preferred_genres" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "disliked_genres" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "prefers_anime" BOOLEAN NOT NULL DEFAULT false,
    "prefers_movies" BOOLEAN NOT NULL DEFAULT true,
    "prefers_series" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_preferences_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "media" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "media_type" "MediaType" NOT NULL,
    "tmdb_id" INTEGER,
    "anilist_id" INTEGER,
    "total_seasons" INTEGER,
    "total_episodes" INTEGER,
    "release_year" INTEGER,
    "poster_url" TEXT,
    "genres" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "media_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_media" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "media_id" TEXT NOT NULL,
    "status" "WatchStatus" NOT NULL,
    "current_season" INTEGER,
    "current_episode" INTEGER,
    "started_at" TIMESTAMP(3),
    "completed_at" TIMESTAMP(3),
    "rating" SMALLINT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_media_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "episode_progress" (
    "id" TEXT NOT NULL,
    "user_media_id" TEXT NOT NULL,
    "season_number" INTEGER NOT NULL,
    "episode_number" INTEGER NOT NULL,
    "watched" BOOLEAN NOT NULL DEFAULT false,
    "watched_at" TIMESTAMP(3),

    CONSTRAINT "episode_progress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "chat_messages" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "role" "MessageRole" NOT NULL,
    "content" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "chat_messages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "semantic_memory" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "memory_type" "MemoryType" NOT NULL,
    "reference_id" TEXT,
    "vector_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "semantic_memory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "user_preferences_user_id_key" ON "user_preferences"("user_id");

-- CreateIndex
CREATE INDEX "media_tmdb_id_idx" ON "media"("tmdb_id");

-- CreateIndex
CREATE INDEX "media_anilist_id_idx" ON "media"("anilist_id");

-- CreateIndex
CREATE UNIQUE INDEX "media_tmdb_id_media_type_key" ON "media"("tmdb_id", "media_type");

-- CreateIndex
CREATE UNIQUE INDEX "media_anilist_id_media_type_key" ON "media"("anilist_id", "media_type");

-- CreateIndex
CREATE INDEX "user_media_user_id_idx" ON "user_media"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "user_media_user_id_media_id_key" ON "user_media"("user_id", "media_id");

-- CreateIndex
CREATE INDEX "episode_progress_user_media_id_idx" ON "episode_progress"("user_media_id");

-- CreateIndex
CREATE UNIQUE INDEX "episode_progress_user_media_id_season_number_episode_number_key" ON "episode_progress"("user_media_id", "season_number", "episode_number");

-- CreateIndex
CREATE INDEX "chat_messages_user_id_created_at_idx" ON "chat_messages"("user_id", "created_at");

-- CreateIndex
CREATE INDEX "semantic_memory_user_id_memory_type_idx" ON "semantic_memory"("user_id", "memory_type");

-- AddForeignKey
ALTER TABLE "user_preferences" ADD CONSTRAINT "user_preferences_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_media" ADD CONSTRAINT "user_media_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_media" ADD CONSTRAINT "user_media_media_id_fkey" FOREIGN KEY ("media_id") REFERENCES "media"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "episode_progress" ADD CONSTRAINT "episode_progress_user_media_id_fkey" FOREIGN KEY ("user_media_id") REFERENCES "user_media"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "chat_messages" ADD CONSTRAINT "chat_messages_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "semantic_memory" ADD CONSTRAINT "semantic_memory_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
