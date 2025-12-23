Environment setup (local and Render)

Overview
--------
- Do NOT commit real secrets. Use `.env` files locally and set environment variables in Render Dashboard for production.

Local development
-----------------
1. Copy example files:
   - `cp backend/.env.example backend/.env`
   - `cp .env.example .env.local`
2. Fill real values in these local files (do not commit them).
3. Start services:
   - Backend: `cd backend && npm install && npm run dev` (uses `backend/.env`)
   - Frontend: `npm install && npm run dev` (frontend uses `.env.local` or `.env` during dev)

Render (production)
--------------------
- In each Render service, go to **Environment** → **Environment Variables** and add variables from `.env.example` (use production values).
- For frontend build, **set `VITE_API_URL`** to your backend's Render URL before building.

Common variables to set
-----------------------
Backend (in Render Web Service):
- SUPABASE_URL
- SUPABASE_SERVICE_ROLE_KEY
- SUPABASE_ANON_KEY
- JWT_SECRET
- DATABASE_URL

Frontend (Static Site build env):
- VITE_API_URL
- VITE_SUPABASE_URL (if needed)
- VITE_SUPABASE_ANON_KEY (if needed)

Security notes
--------------
- If any secret accidentally gets committed, rotate/revoke it immediately (e.g., create a new Supabase service key).
- Keep `.env` files listed in `.gitignore` so they are never committed.
