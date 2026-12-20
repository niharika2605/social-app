# Mini Social Post App

MERN app: signup/login, create text/image posts, public feed with infinite scroll, likes and comments (usernames saved).

## Run locally
Backend:
  cd backend && cp .env.example .env   (fill MONGO_URI and JWT_SECRET)
  npm install && npm run dev

Frontend:
  cd frontend && cp .env.example .env
  npm install && npm run dev

## Design notes
- Two collections only: users, posts. Comments are embedded in posts, likes are stored as an array of usernames.
- Images are compressed in the browser (max 800px) and stored as base64 in the post.
- Feed uses cursor pagination (by _id) with infinite scroll.
- Likes and comments update optimistically for instant UI feedback.

## Deploy
- Backend: Render (root: backend, build: npm install, start: npm start). Env: MONGO_URI, JWT_SECRET, CLIENT_URL (frontend URL).
- Frontend: Vercel/Netlify (root: frontend, build: npm run build, output: dist). Env: VITE_API_URL (Render URL).
- Database: MongoDB Atlas (allow 0.0.0.0/0 in Network Access).
