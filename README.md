# Job Tracker — Web

Next.js frontend for an AI-assisted job application tracker: a dashboard for
jobs and applications, follow-up reminders, analytics, and resume-fit analysis,
cover letters and interview questions for a job description.

API: [jobtracker-be](https://github.com/Shivani2211-dev/jobtracker-be)

## Stack

Next.js 14 (App Router) · TypeScript · MUI · Zustand · Axios.

## Run locally

Start the API first (see the backend README), then:

```bash
npm install
cp .env.local.example .env.local   # points at http://localhost:8000 by default
npm run dev
```

Open http://localhost:3000.

## Checks

```bash
npm run typecheck
npm run build
```

CI runs both on every push.

## Deploy (Vercel)

Import this repository in Vercel, set `NEXT_PUBLIC_API_URL` to the deployed API
URL, and deploy. Then add the Vercel URL to the API's `FRONTEND_ORIGIN` so the
browser is allowed to call it.

`NEXT_PUBLIC_API_URL` is compiled into the build, so redeploy after changing it.
