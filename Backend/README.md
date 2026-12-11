# Edu Expert — Backend API (FastAPI + SQLAlchemy)

Backend implementation for **Edu Expert (এডু এক্সপার্ট)** covering all **26 core Education Management System modules** specified in `Backendreadme.md`, with **OAuth2PasswordRequestForm** JWT authentication.

## Quickstart

```powershell
# 1. Activate virtual environment
.venv\Scripts\Activate.ps1

# 2. Optional: create a local settings file (it overrides .env.example)
Copy-Item .env.example .env

# 3. Run API server
uvicorn app.main:app --reload
```

The app loads settings from `.env.example`; a local `.env` takes precedence
when present. The app requires PostgreSQL and has no SQLite fallback. Set
`DATABASE_URL` in `.env` to a valid URL beginning with
`postgresql+psycopg://`. For Supabase, use the host and credentials from your
project's database settings and keep `sslmode=require` in the URL. The example
file shows the expected URL format; replace its placeholders with your project
values.

### Render deployment with Supabase

Render services use an IPv4-only network for outbound connections, while a
Supabase direct database URL may resolve to IPv6. In Supabase, open **Connect**
and copy the **Session pooler** URL (IPv4, port `5432`). Set that URL as
`DATABASE_URL` in the Render web service's environment settings. Keep the
pooler-provided username, host, port, and SSL options as shown; they differ
from the direct connection URL. Redeploy after saving the environment variable.

Open interactive Swagger docs at `http://127.0.0.1:8000/docs` and authenticate using the **Authorize** button (`OAuth2PasswordRequestForm` at `POST /api/v1/auth/login`).

### Default Demo Accounts (Seeded Automatically)

| Role | Username | Password |
|---|---|---|
| Admin | `admin` | `admin123` |
| Principal | `principal` | `principal123` |
| Accountant | `accountant` | `accountant123` |
| Teacher | `teacher` | `teacher123` |
| Student | `student` | `student123` |

## Testing

```powershell
.venv\Scripts\pytest.exe -v
```
