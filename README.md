# Ritmo Vital

[Español](README.es.md) · [Specifications](specs/README.md)

Ritmo Vital aims to help older adults understand their recent physical activity. This scaffold contains a health endpoint, a placeholder page and an empty CDK app. Product features and the demo are pending.

Tested on Windows with PowerShell, Python 3.13.13, uv 0.12.3, Node.js 24.18.0 and npm 11.16.0. Start each block at the repository root in a separate terminal. No AWS credentials are needed.

## Backend

```powershell
cd backend
uv sync --locked --python 3.13
uv run --locked --python 3.13 pytest -q
uv run --locked --python 3.13 uvicorn main:app --app-dir src
```

Open [GET /health](http://127.0.0.1:8000/health) and check for `{"status":"ok"}`.

## Frontend

```powershell
cd frontend
npm ci --no-audit --no-fund
npm run typecheck
npm run build
npm run dev -- --host 127.0.0.1 --strictPort
```

Open the page at [http://127.0.0.1:5173](http://127.0.0.1:5173). Stop each server with Ctrl+C.

## Infrastructure

```powershell
cd infrastructure
npm ci --no-audit --no-fund
npm run build
```

This step only compiles TypeScript. Linux ARM64 packaging and execution remain unverified.
