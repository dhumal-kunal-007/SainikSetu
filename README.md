# SainikSetu

SainikSetu is a career-transition hub designed around veterans’ service experience. The product flow is service history → civilian skill translation → career direction → skill development → employment.

## Phase 1: Foundation

The foundation and veteran profile increments are in place: responsive landing page, Django API, PostgreSQL/Redis/Celery configuration, Docker Compose, CI checks, email/password registration and login, JWT refresh/revocation, basic onboarding, a guided Smart Profile Builder, and optional PDF/DOCX resume upload with private storage and text extraction. Resume OCR, AI skill extraction, verification, matching, and other career workflows remain in later phases.

## Requirements

- Docker Desktop with Compose, or Python 3.13 and Node.js 22 or later with npm.
- Copy `.env.example` to `.env` before starting Compose.

## Run with Docker

```powershell
Copy-Item .env.example .env
docker compose up --build
```

Open <http://localhost:5173> for the web app and <http://localhost:8000/api/health/> for the API health check.

Registration is available at `/register`; sign-in is at `/login`. Veteran registration creates only the veteran role. After sign-in, incomplete veterans complete identity/profile setup; the backend then routes them to the dashboard, where the existing-resume and no-resume paths converge on one career profile. Resume files are limited to PDF/DOCX and 8 MB; scanned PDFs are stored for later OCR and extracted content never overwrites profile fields automatically.

## Run locally

Backend, from the repository root:

```powershell
py -3.13 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r backend/requirements.txt
python backend/manage.py migrate
python backend/manage.py runserver
```

Frontend, from `frontend/`:

```powershell
npm ci
npm run dev
```

For local backend use, set database values with environment variables. `DATABASE_URL` may point at local PostgreSQL; without it Django uses SQLite.

## Checks

```powershell
cd backend; python -m pytest; python manage.py check
cd ../frontend; npm run typecheck; npm run lint; npm run build
```

See [docs/architecture.md](docs/architecture.md), [docs/database.md](docs/database.md), [docs/api.md](docs/api.md), [docs/security.md](docs/security.md), and [docs/deployment.md](docs/deployment.md).
