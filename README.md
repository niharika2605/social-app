# Mini Social Post App

A MERN social feed where users can sign up, post text or images, like and comment. The UI is inspired by the Social page of the TaskPlanet app.

## Live Demo

- Frontend: https://social-app-sage-gamma.vercel.app
- Backend API: https://social-backend-4prv.onrender.com

The backend runs on Render's free tier and sleeps when idle, so the first request can take 30 to 50 seconds.

## Features

- Signup and login with email and password (bcrypt hashing, JWT auth)
- Create a post with text, an image, or both (either one is enough)
- Public feed showing username, content, like count and comment count
- Like and unlike any post, and comment on any post
- Usernames of people who liked or commented are saved
- Likes and comments update instantly in the UI (optimistic updates)
- Users can delete their own posts (owner check on the server)
- Cursor based pagination with infinite scroll
- Search and filter chips (All, My Posts, Liked) on the loaded posts
- Responsive dark UI styled after the TaskPlanet Social page

## Tech Stack

- Frontend: React.js (Vite), plain CSS (no Tailwind)
- Backend: Node.js, Express, Mongoose, JSON Web Tokens, bcryptjs
- Database: MongoDB Atlas
- Hosting: Vercel (frontend), Render (backend)

## Project Structure

```
social-app/
  backend/
    server.js
    models/        User.js, Post.js
    routes/        auth.js, posts.js
    middleware/    auth.js
  frontend/
    src/
      App.jsx, api.js, utils.js, styles.css
      components/  AuthForm, CreatePost, Feed, PostCard, Icons
```

## Run Locally

Requirements: Node.js 18 or newer and a MongoDB connection string (Atlas or local).

Backend:

```
cd backend
cp .env.example .env
npm install
npm run dev
```

Frontend (in a second terminal):

```
cd frontend
cp .env.example .env
npm install
npm run dev
```

Environment variables:

| File | Variable | Purpose |
| --- | --- | --- |
| backend/.env | MONGO_URI | MongoDB connection string |
| backend/.env | JWT_SECRET | Secret used to sign login tokens |
| backend/.env | CLIENT_URL | Frontend URL allowed by CORS |
| frontend/.env | VITE_API_URL | Backend URL |

## API Endpoints

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| POST | /api/auth/signup | No | Create an account |
| POST | /api/auth/login | No | Log in, returns a token |
| GET | /api/posts?limit=8&cursor=ID | No | Public feed, newest first |
| POST | /api/posts | Yes | Create a post (text, image, or both) |
| POST | /api/posts/:id/like | Yes | Like or unlike a post |
| POST | /api/posts/:id/comment | Yes | Add a comment |
| DELETE | /api/posts/:id | Yes | Delete your own post |

## Database Design

Two collections only:

- users: username, email, password (hashed)
- posts: user, username, text, image, likes (array of usernames), comments (embedded list of username and text), timestamps

## Design Notes

- Comments are embedded in the post document and likes are stored as an array of usernames, so no third collection is needed.
- Images are compressed in the browser (max 800px) and stored as base64 in the post, because Render's disk does not persist between restarts.
- The feed uses cursor pagination by `_id` with an IntersectionObserver for infinite scroll.
- Likes use `$addToSet` and `$pull`, so one user can never like a post twice.
- The delete route checks that the logged in user owns the post.

## Deployment

- Database: MongoDB Atlas (Network Access allows 0.0.0.0/0).
- Backend: Render web service. Root directory `backend`, build command `npm install`, start command `npm start`. Set MONGO_URI, JWT_SECRET and CLIENT_URL.
- Frontend: Vercel. Root directory `frontend`, build command `npm run build`, output directory `dist`. Set VITE_API_URL to the Render URL.