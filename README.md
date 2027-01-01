# BriefReady

BriefReady turns client project requests into editable briefs with traceable
requirements and Gemini-powered clarification questions.

## Project layout

- `frontend/` — Next.js web application
- `BreifReady/backend/` — Express API
- `BreifReady/ai-engine/` — Gemini analysis helpers

See [BreifReady/README.md](./BreifReady/README.md) for setup, environment
variables, database migrations, and local development instructions.

## Hosting note

The backend stores uploaded documents and generated files on its local
filesystem. This is suitable for a demo on an ephemeral host, but those files
may be lost when the host restarts or redeploys. Use persistent storage before
relying on hosted uploads for important data.
