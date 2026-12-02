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
- Responsive student and tutor workspaces.

## Technology
- Frontend: HTML5, CSS3 and vanilla JavaScript
- Backend: Node.js and Express
- Database: MongoDB Atlas with Mongoose
- Security: bcrypt password hashing, JWT authentication, Helmet and rate limiting
- Hosting: Render Web Service

## Run locally
Requirements: Node.js 20+ and MongoDB Atlas or a local MongoDB instance.
```bash
npm install
cp .env.example .env
# Set MONGODB_URI and JWT_SECRET in .env
npm start
```
Open `http://localhost:5000`. API health is available at `/api/health`.

## Render deployment
Connect this personal fork to a Render Web Service and select the `full-stack-platform` branch.
- Build command: `npm install`
- Start command: `npm start`
- Environment variables: `NODE_ENV=production`, `MONGODB_URI`, and `JWT_SECRET`
- Health check path: `/api/health`

Create a MongoDB Atlas database and allow the Render service to connect before deploying. Use a strong, unique JWT secret. Never commit real credentials to GitHub. The service intentionally refuses to start if required database or JWT configuration is missing.

## Assessment engine
The initial question bank contains sample multiple-choice questions across ICT, Programming, Database Fundamentals and Mathematics. The assessment generator selects questions by subject, topic and requested level. Results are automatically marked and mapped to an achieved level. Expand and review the question bank before using this as a real educational assessment system; the included questions are demonstration content, not a validated examination standard.

## Original academic project
- Original collaborative repository: https://github.com/IT24100734/SkillTracking---Management-System-for-tutor-platform
- Personal fork: https://github.com/supun22lakshan/SkillTracking---Management-System-for-tutor-platform

This implementation is maintained on the `full-stack-platform` branch of the personal fork. It does not modify the original university repository.