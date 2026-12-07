# FinTrack (ZAR)
React+TS+Tailwind+Framer Motion+Recharts client, Express API, PostgreSQL.
## Run
1. `createdb fintrack && psql fintrack -f server/schema.sql`
2. `cd server && cp .env.example .env` (set DATABASE_URL, JWT_SECRET) `&& npm i && npm start` (port 4000)
3. `cd client && npm i && npm run dev` (http://localhost:5173, proxies /api)
## Deploy
- DB: managed Postgres (Neon/Supabase/RDS); run schema.sql. Set DATABASE_URL (add `?sslmode=require` if needed).
- API: any Node host (Render/Railway/Fly). Env: DATABASE_URL, JWT_SECRET (long random), CLIENT_ORIGIN, PORT.
- Client: `npm run build`, host `client/dist` (Netlify/Vercel/Nginx) and proxy `/api` to the API, or serve dist from Express.
