# GetFly Personal To-Do App

A multi-user personal task manager built for the GetFly Technologies internship assignment.

## Technology
- Frontend: React.js + Vite
- Backend: Node.js + Express.js
- Database: MongoDB + Mongoose
- Authentication: JWT + bcryptjs

## Features
- Register, login and logout
- Private task CRUD (create, read, update, delete)
- Mark tasks complete and reopen them
- Task title, description, priority and due date/time
- Pending, completed, overdue and upcoming dashboard summaries
- Search and status/priority filters
- Profile update and password change
- Responsive dashboard layout

## Project structure
```text
getfly-personal-todo/
  backend/
    src/
      config/db.js
      middleware/auth.js
      models/User.js
      models/Task.js
      routes/auth.js
      routes/tasks.js
      routes/profile.js
      server.js
    .env.example
    package.json
  frontend/
    src/
      components/
      App.jsx
      api.js
      main.jsx
      styles.css
    index.html
    package.json
    vite.config.js
  README.md
```

## Requirements
Install Node.js 18 or newer and create a MongoDB database (local MongoDB or MongoDB Atlas).

## 1. Configure and run the backend
```bash
cd backend
npm install
```
Copy `.env.example` to `.env`, then set:
- `MONGO_URI`: your MongoDB connection string
- `JWT_SECRET`: a long random secret
- `PORT`: optional, defaults to 5000
- `CLIENT_URL`: frontend URL, defaults to http://localhost:5173

Start:
```bash
npm run dev
```
The API runs at `http://localhost:5000`.

## 2. Configure and run the frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the URL printed by Vite, normally `http://localhost:5173`.

## 3. Test with two users
1. Register User A and create a few tasks.
2. Log out and register User B.
3. Confirm User B sees only their own tasks.
4. Log back in as User A and confirm their tasks remain available.
5. Try changing a task ID in the browser/API. The backend checks both the task ID and authenticated user ID, so another user's task cannot be read, updated, completed or deleted.

## Privacy implementation
Every task stores an `owner` field referencing its user. The authentication middleware verifies the JWT and attaches the authenticated user ID to the request. Every task query and mutation includes `{ owner: req.user.id }`. The frontend filtering is only for presentation; privacy is enforced on the backend.

There is no admin account, sharing or task assignment feature.

## API overview
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/tasks`
- `POST /api/tasks`
- `GET /api/tasks/:id`
- `PUT /api/tasks/:id`
- `PATCH /api/tasks/:id/toggle`
- `DELETE /api/tasks/:id`
- `GET /api/profile`
- `PUT /api/profile`
- `PUT /api/profile/password`
- `GET /api/health`

All task and profile routes require `Authorization: Bearer <token>`.

## Production notes
- Use HTTPS.
- Set a strong, unique `JWT_SECRET`.
- Never commit `.env` or real credentials.
- Configure MongoDB Atlas network access carefully.
- Set `CLIENT_URL` to the deployed frontend origin.
- Use a managed host for the API and frontend.
- Consider rate limiting, email verification and automated tests before production use.

## GitHub submission
Create a repository, commit the complete source code and push it:
```bash
git init
git add .
git commit -m "Build GetFly personal todo app"
git branch -M main
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```
Submit the repository link (or both links if frontend/backend are separated).
