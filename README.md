# CampusSathi Full-stack

## Quick start
1. Install Node.js and MongoDB (local MongoDB or Atlas connection string).
2. In this project folder, run `npm install`.
3. Create a `.env` file with a long `JWT_SECRET` and a MongoDB connection string in `MONGO_URI` (or `MONGO_URL`).
4. Run `node src/seed.js` once to add demo teacher/canteen/notification records.
5. Start the app: `npm run dev`.
6. Open **http://localhost:5000**. Express serves both the API and the integrated frontend.

## Features wired to the API
- Signup/login (JWT auth)
- Profile load and update
- Teacher database search
- Past-paper search, upload and download
- Lost-ID report and optional image upload
- Print queue upload/token (no actual printer connection)
- Canteen crowd level read/update
- Notifications read and mark-read
- Dashboard metrics
- Server-side GPA calculation (login required)

API base is automatically set for same-origin use; if opening the frontend from another development server, the API defaults to `http://localhost:5000/api`. You may override via browser console: `localStorage.setItem('campussathi_api','http://localhost:5000/api')`.

## Railway deployment
Add a MongoDB service to the Railway project, then provide its connection string to the app service as `MONGO_URI` (for example, reference `${{MongoDB.MONGO_URL}}`, replacing `MongoDB` with the actual service name). The app also accepts `MONGO_URL` directly. Set `JWT_SECRET` in the app service variables as well.

## Security / deployment notes
This scaffold is for development. Before deployment, add rate limiting, stricter input validation, administrator roles and permissions, production HTTPS, and security review for sensitive lost-ID images. Sample teachers and notices are demo seed data. Password reset and real printer integration are not implemented.
