# SkillTracking — Student Skill Assessment & Tutor Marketplace

<p align="center">
  <strong>Assess skills. Track progress. Connect with tutors.</strong>
</p>

<p align="center">
  <a href="https://skilltracking-frontend.vercel.app">Live Application</a> ·
  <a href="https://skilltracking-fullstack.onrender.com/api/health">Backend Health</a> ·
  <a href="https://github.com/supun22lakshan/SkillTracking---Management-System-for-tutor-platform">Source Code</a>
</p>

SkillTracking is a full-stack educational platform that brings student skill assessment, learning-progress tracking, and tutor discovery into one application. Students can complete topic-based assessments and review their progress, while tutors can manage teaching profiles and respond to class requests.

> **Project background:** This repository is a personal fork and implementation/deployment effort based on a collaborative university project. The original team repository is credited in the [Academic project context](#academic-project-context) section. This README distinguishes the personal-fork work from the original team project.

## Live deployment

| Component | Platform | Status | Link |
|---|---|---|---|
| Frontend | Vercel | Production deployment verified | [Open SkillTracking](https://skilltracking-frontend.vercel.app) |
| Backend API | Render | Health check verified | [API health endpoint](https://skilltracking-fullstack.onrender.com/api/health) |
| Database | MongoDB Atlas | Backend reports connected | Verified through API health response |

The backend health endpoint currently returns a successful service response and confirms its database connection. This verifies service availability, but does not by itself prove every user workflow has passed end-to-end testing.

## Features

### Student learning
- Student registration and login.
- Subject- and topic-based skill assessments using a structured question bank.
- Automatic marking, explanations, and achieved-skill-level calculation.
- Assessment history and topic-level progress summaries.
- Learning activity records and CSV export of student results.
- Tutor-code linking to share progress with a tutor.

### Tutor workspace
- Tutor registration and role-specific workspace.
- Tutor-code-based access to linked student progress.
- Tutor profile management, including teaching subjects and levels.
- Weekly availability and hourly-rate settings.
- Booking request management and completed-class records.
- Earnings summaries calculated from completed classes.

### Tutor marketplace
- Public tutor discovery.
- Filtering by subject, study level, availability day, and hourly rate.
- Profile publishing and student-facing profile previews.
- Student class requests and tutor acceptance/cancellation workflows.
- Availability-aware booking slots with Colombo time-zone handling.

### Platform and security
- Role-specific student and tutor operations.
- Password hashing and JWT-based authentication.
- API security headers and rate limiting.
- MongoDB persistence through Mongoose.
- Responsive React interface for desktop and mobile layouts.

## Technology stack

| Area | Technologies |
|---|---|
| Frontend | React 18, Vite 6, Tailwind CSS 4, Lucide React |
| Backend | Node.js 20+, Express 4 |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JSON Web Tokens, bcryptjs |
| API protection | Helmet, express-rate-limit, CORS |
| Deployment | Vercel, Render |
| CI | GitHub Actions |

## Architecture

```mermaid
flowchart TD
    U[Students and Tutors] --> FE[React + Vite Frontend]
    FE -->|HTTPS /api requests| API[Express REST API on Render]
    API --> AUTH[Authentication and Role Checks]
    API --> ASSESS[Assessment and Progress Services]
    API --> MARKET[Tutor Profiles and Booking Services]
    AUTH --> DB[(MongoDB Atlas)]
    ASSESS --> DB
    MARKET --> DB
    CI[GitHub Actions] -. validate and build .-> FE
    CI -. syntax checks and tests .-> API
```

The Vercel frontend rewrites `/api/*` requests to the Render API. Database credentials and the JWT secret are configured on the backend service and must never be committed to the repository or exposed in frontend code.

## Screenshots

The live application is available at [skilltracking-frontend.vercel.app](https://skilltracking-frontend.vercel.app). Screenshots are not included in this repository yet. Capture the current deployed interface (landing page, student dashboard, tutor dashboard, and tutor marketplace) and add the image files under `docs/screenshots/` before embedding them here. Only use screenshots with demo data and no personal account information.

## Local development

### Requirements
- Node.js 20 or newer
- npm
- MongoDB Atlas connection string or a local MongoDB instance

### 1. Clone the repository

```bash
git clone https://github.com/supun22lakshan/SkillTracking---Management-System-for-tutor-platform.git
cd SkillTracking---Management-System-for-tutor-platform
git checkout full-stack-platform
```

### 2. Configure the backend

```bash
npm install
```

Copy `.env.example` to `.env` and configure the following values:

| Variable | Purpose |
|---|---|
| `NODE_ENV` | Runtime environment |
| `PORT` | Backend port (default: 5000) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Long, unique signing secret (at least 32 characters) |

Start the backend:

```bash
npm start
```

### 3. Start the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Vite proxies API requests to `http://localhost:5000` by default. Set `API_PROXY_TARGET` if the backend uses another local address.

## Validation

The repository includes a GitHub Actions workflow that runs on pushes and pull requests targeting `full-stack-platform`. It performs:

- Backend JavaScript syntax checks.
- Backend automated tests.
- Frontend dependency installation.
- Vite production build.

Run the checks locally:

```bash
npm run check
npm test
npm run build --prefix frontend
```

A successful API health check confirms that the backend is running and connected to MongoDB. For a complete release check, also test registration/login for both roles, profile permissions, tutor discovery, booking creation, tutor acceptance, cancellation, and completion using separate test accounts.

## Scope and limitations

- Tutor earnings are estimates based on completed class records; the platform does not process payments or issue payouts.
- Tutor profiles are self-managed and are not independently verified for identity or qualifications.
- The included assessment questions are demonstration content, not a validated examination standard. Review and expand the question bank before using it for formal assessment.
- A healthy backend endpoint does not guarantee that every end-to-end user journey has been tested.

## Academic project context

The original university project was developed collaboratively. This repository is a personal fork used for continued implementation and deployment work; it should not be presented as sole authorship of the original team project.

- Original collaborative repository: [IT24100734/SkillTracking---Management-System-for-tutor-platform](https://github.com/IT24100734/SkillTracking---Management-System-for-tutor-platform)
- Personal fork: [supun22lakshan/SkillTracking---Management-System-for-tutor-platform](https://github.com/supun22lakshan/SkillTracking---Management-System-for-tutor-platform)
- Active deployment branch: `full-stack-platform`

## Links

- **Live application:** https://skilltracking-frontend.vercel.app
- **Backend health:** https://skilltracking-fullstack.onrender.com/api/health
- **GitHub repository:** https://github.com/supun22lakshan/SkillTracking---Management-System-for-tutor-platform
- **Production branch:** `full-stack-platform`
