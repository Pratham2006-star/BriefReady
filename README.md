# BriefReady

BriefReady turns client project requests into editable briefs with traceable
requirements and Gemini-powered clarification questions.

## Project layout

- `frontend/` — Next.js web application
- `BreifReady/backend/` — Express API
- `BreifReady/ai-engine/` — Gemini analysis helpers

See [BreifReady/README.md](./BreifReady/README.md) for setup, environment
variables, database migrations, and local development instructions.

## Free demo deployment

The root `render.yaml` defines a free Render demo for the frontend, API,
PostgreSQL, and Redis-compatible rate-limit store. In Render, create a new
Blueprint from this GitHub repository and select the `render.yaml` file.
Add `GEMINI_API_KEY` to the API service's environment to enable Gemini
analysis and completion.

## Hosting note

The backend stores uploaded documents and generated files on its local
filesystem. This is suitable for a demo on an ephemeral host, but those files
may be lost when the host restarts, sleeps, or redeploys. The free Render
Postgres database expires after 30 days and free Redis data is temporary.
This setup is only for a short-lived demo; use persistent services before
relying on hosted uploads or account data.
