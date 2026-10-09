# Local deployment

Copy `.env.example` to `.env`, then run `docker compose up --build`. The frontend is available at `http://localhost:5173`; API health is at `http://localhost:8000/api/health/`.

PostgreSQL and Redis have health checks. The API waits for those checks before starting. The optional Celery worker is started with `docker compose --profile tasks up --build`.

This Compose file is for development. Before deployment, use a production WSGI server, a built static frontend, managed or backed-up PostgreSQL, private object storage, TLS termination, strong environment secrets, and production Django settings. Do not expose the development database port or Django development server publicly.
