# SkillTracking – Tutor Discovery & Learning Progress Platform

A collaborative university project concept, presented here through a separate, interactive portfolio demonstration.

SkillTracking explores how tutor discovery can be combined with student skill assessment and learning-progress records. The deployment demo provides a responsive tutor directory, filters, skill-level assessment form and a learning activity tracker.

> **Demo scope:** This branch is a lightweight portfolio demo. Assessment and activity entries are stored in the visitor's browser using local storage. It does not provide production accounts, server-side student records, real tutor bookings, or a persistent shared database. Do not enter personal or sensitive information.

## Live demo

The live URL will be added after deployment and verification.

## Features in this demo

- Browse sample tutor profiles.
- Filter sample tutors by subject, teaching level, availability and hourly fee.
- Record a self-assessed skill level for a learning topic.
- Add notes to assessment records.
- Record completed learning activities.
- Review topic counts and a simple average skill-level indicator.
- Responsive layout for desktop and mobile.

## Technology

- HTML5 and CSS3
- Vanilla JavaScript
- Browser local storage for demo-only records
- Node.js and Express for static hosting and a health-check endpoint
- Render deployment blueprint

## Run locally

Requirements: Node.js 20 or newer.

```bash
npm install
npm start
```

Open [http://localhost:5000](http://localhost:5000). Check the server health endpoint at [http://localhost:5000/api/health](http://localhost:5000/api/health).

## Deploy on Render

This repository includes a `render.yaml` blueprint. Create a new Render Web Service from this personal fork and select the `deployment-preparation` branch. Render uses `npm install` to build and `npm start` to launch the app. The service health check is `/api/health`.

No database credentials or production secrets are required for this demo.

## Academic project and attribution

SkillTracking originated as a **collaborative university team project**. This repository is a personal fork of the original team repository; the upstream project and its contributors retain credit for the collaborative work.

- Original team repository: [IT24100734/SkillTracking---Management-System-for-tutor-platform](https://github.com/IT24100734/SkillTracking---Management-System-for-tutor-platform)
- Personal fork: [supun22lakshan/SkillTracking---Management-System-for-tutor-platform](https://github.com/supun22lakshan/SkillTracking---Management-System-for-tutor-platform)

### Individual contribution

The repository owner’s confirmed contribution to the university project included student skill measurement, preparing assessment test papers based on students’ skill levels, and tracking student skills and progress. The original team project should be credited as collaborative work; this personal deployment demo is maintained separately on the `deployment-preparation` branch.

## Branch information

This portfolio demo is developed on `deployment-preparation`. It does not change the original university repository or merge changes into the upstream project.