# What are you watching right now?

## Run locally (no database needed)
1. Copy `.env.local.example` to `.env.local`, fill only TMDB_TOKEN
2. `npm install` then `npm run dev` -> http://localhost:3000

## Go live (free)
1. supabase.com: new project -> SQL Editor -> paste `schema.sql` -> Run
2. Supabase Settings > API: copy the Project URL and the service_role key
3. Push this folder to a GitHub repo
4. vercel.com: Import the repo. Under Environment Variables add TMDB_TOKEN, SUPABASE_URL, SUPABASE_SERVICE_KEY. Deploy.
Never share the service_role key or TMDB token publicly.
