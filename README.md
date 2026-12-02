# SkillTracking – Student Skill Assessment & Progress Platform

SkillTracking is a full-stack learning platform concept that helps students measure their current skills, complete topic-based assessments, review feedback and track learning progress. Tutors can share a tutor code with students and review the progress of linked accounts.

> **Project context:** SkillTracking originated as a collaborative university team project. This is a personal-fork implementation and deployment effort. The original team repository remains credited below. The repository owner's confirmed academic contribution was student skill measurement, preparing assessment papers based on student skill levels, and tracking student skills and progress. Do not represent the original team project as solo work.

## Core capabilities
- Student and tutor registration and login with hashed passwords and signed sessions.
- Subject and topic catalogue backed by MongoDB.
- Skill-level-based quiz generation from a structured question bank.
- Automatic marking, achieved-level calculation and answer explanations.
- Persistent assessment history and topic-level progress summaries.
- Learning activity records and CSV export of student results.
- Tutor codes that allow students to link their accounts and share progress with that tutor.
- Tutor discovery directory with subject, study-level, availability-day and hourly-rate filters.
- Tutor profiles with teaching subjects, qualifications/levels, weekly availability and LKR hourly rates.
- Student class requests, tutor acceptance/cancellation and completed-class records.
- Tutor earnings summaries calculated from completed classes (not live payment processing).
- Student and tutor profile management, plus student booking management.
- Responsive React student, tutor and marketplace workspaces.

## Technology
- Frontend: React, Vite, Tailwind CSS v4 and Lucide icons
- Backend: Node.js and Express
- Database: MongoDB Atlas with Mongoose
- Security: bcrypt password hashing, JWT authentication, Helmet and rate limiting
- Hosting: Vercel (frontend) and Render (backend)

## Frontend deployment – Vercel
Import this personal fork into Vercel and configure:
- **Root Directory:** `frontend`
- **Framework Preset:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Install Command:** `npm install`

The `frontend/vercel.json` file rewrites `/api/*` requests to the Render backend:
`https://skilltracking-fullstack.onrender.com`.
No database credentials or JWT secrets belong in Vercel frontend environment variables. Keep `MONGODB_URI` and `JWT_SECRET` only in the Render backend environment.

## Backend deployment – Render
The backend service uses the repository root:
- Build command: `npm install`
- Start command: `npm start`
- Health check path: `/api/health`
- Environment variables: `NODE_ENV=production`, `MONGODB_URI`, and `JWT_SECRET`

Create a MongoDB Atlas database and allow the Render service to connect before deploying. Use a strong, unique JWT secret. Never commit real credentials to GitHub. The service intentionally refuses to start if required database or JWT configuration is missing.

## Run locally
Requirements: Node.js 20+ and MongoDB Atlas or a local MongoDB instance.

Backend:
```bash
npm install
cp .env.example .env
# Set MONGODB_URI and JWT_SECRET in .env
npm start
```

Frontend (in a second terminal):
```bash
cd frontend
npm install
npm run dev
```

Vite proxies `/api` requests to `http://localhost:5000` by default. Set `API_PROXY_TARGET` if the local backend runs elsewhere. Open the Vite URL shown in the terminal.

## Tutoring marketplace scope\n\nThe tutoring marketplace supports public tutor discovery, profile publishing, student booking requests, tutor booking management and estimated earnings based on completed class records. The earnings view is a record-keeping estimate only: it does not process payments, hold funds or issue tutor payouts. Tutor profile publication is self-managed and does not represent independent qualification verification.\n\n## Assessment engine
The initial question bank contains sample multiple-choice questions across ICT, Programming, Database Fundamentals and Mathematics. The assessment generator selects questions by subject, topic and requested level. Results are automatically marked and mapped to an achieved level. Expand and review the question bank before using this as a real educational assessment system; the included questions are demonstration content, not a validated examination standard.

## Original academic project
- Original collaborative repository: https://github.com/IT24100734/SkillTracking---Management-System-for-tutor-platform
- Personal fork: https://github.com/supun22lakshan/SkillTracking---Management-System-for-tutor-platform

This implementation is maintained on the `full-stack-platform` branch of the personal fork. It does not modify the original university repository.

## Production deployment tracking

- **Vercel project:** `skilltracking-frontend`
- **Production frontend URL:** https://skilltracking-frontend.vercel.app
- **Production deployment branch:** `full-stack-platform`
- **Vercel root directory:** `frontend`

Deployments should be created from pushes to `full-stack-platform`. The frontend build is validated with `npm run build` from the `frontend` directory. The backend remains hosted separately on Render.
