# CampusSathi Full-stack

## Quick start
1. Install Node.js and MongoDB (local MongoDB or Atlas connection string).
2. In this project folder, run `npm install`.
3. Copy `.env.example` to `.env`, set a long `JWT_SECRET`, and update `MONGO_URI` if using Atlas.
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

## Security / deployment notes
This scaffold is for development. Before deployment, add rate limiting, stricter input validation, administrator roles and permissions, production HTTPS, and security review for sensitive lost-ID images. Sample teachers and notices are demo seed data. Password reset and real printer integration are not implemented.
