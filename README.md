# CineTrack AI

CineTrack AI is a full-stack app for managing movies, TV shows, and anime using a conversational AI assistant. It combines a React/Vite frontend with an Express/TypeScript backend, Prisma persistence, Redis session memory, Pinecone semantic memory, and external media data from TMDB, AniList, and TVMaze.

## Key Features

- Natural-language AI chat assistant for media tracking
- Track media across lists: Watching, Completed, Watchlist, Favorites, Dropped
- Save and query user media lists with authenticated sessions
- Use OpenAI + LangChain for intent classification, action planning, and conversational responses
- Search and add media from TMDB, AniList, and TVMaze
- Session memory in Redis with semantic memory support via Pinecone
- Responsive frontend with protected routes and rich media pages

## Architecture

- `backend/` — Express API server written in TypeScript
- `frontend/` — React + TypeScript + Vite single-page app
- `backend/src/agents/` — AI agent layers for intent handling, action planning, context, and media workflows
- `backend/src/services/` — Third-party integrations for TMDB, AniList, TVMaze, OpenAI, and embeddings
- `backend/src/memory/` — Session memory via Redis and semantic memory via Pinecone
- `backend/src/repositories/` — Prisma-based data access for users, media, and progress

## Prerequisites

- Node.js 18+ / npm
- PostgreSQL database
- Redis or Upstash Redis instance
- Pinecone index for semantic memory
- OpenAI API key
- TMDB API key

## Environment Variables

Create a `.env` file in `backend/` with values for:

```env
PORT=4000
NODE_ENV=development
DATABASE_URL=postgresql://user:password@host:port/dbname
REDIS_URL=https://<your-redis-url>
REDIS_TOKEN=<your-redis-token>
PINECONE_API_KEY=<your-pinecone-api-key>
PINECONE_INDEX_NAME=<your-pinecone-index-name>
OPENAI_API_KEY=<your-openai-api-key>
OPENAI_CHAT_MODEL=gpt-4o-mini
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
TMDB_API_KEY=<your-tmdb-bearer-token>
TVMAZE_BASE_URL=https://api.tvmaze.com
SESSION_TTL=1800
```

> Note: `TMDB_API_KEY` is required by the backend and must be provided as a bearer token.

## Backend Setup

```bash
cd backend
npm install
npm run prisma:generate
npm run prisma:migrate
npm run dev
```

The backend exposes:

- `GET /health` — health check
- `POST /api/auth/register` — register user
- `POST /api/auth/login` — login user
- `GET /api/user/me` — current user profile
- `POST /api/chat` — chat endpoint for AI media assistant
- `POST /api/media/*` — media operations and list management

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend includes:

- Authentication pages: login, register
- Home page with an AI chat interface
- Media pages: Watching, Completed, Watchlist, Favorites, Dropped
- Stats and settings pages

## Development Workflow

1. Start the backend from `backend/`:
   - `npm run dev`
2. Start the frontend from `frontend/`:
   - `npm run dev`
3. Open the frontend URL shown by Vite and use the app with a logged-in user.

## Useful Commands

- Backend:
  - `npm run dev` — start backend in development mode
  - `npm run build` — compile TypeScript
  - `npm run start` — run built backend
  - `npm run type-check` — run TypeScript type checking
  - `npm run prisma:migrate` — apply Prisma migrations
- Frontend:
  - `npm run dev` — start Vite dev server
  - `npm run build` — build production assets
  - `npm run preview` — preview production build
  - `npm run lint` — lint source files

## Notes

- The AI assistant integrates with `OpenAI`, `TMDB`, `AniList`, and `TVMaze`.
- Backend memory uses Redis for active sessions and Pinecone for semantic context recall.
- The frontend uses React Router, React Query, Zustand, Tailwind CSS, and Sonner for notifications.

## License

This project does not include a license file by default.
