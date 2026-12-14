# Ritmo Vital

[English](README.md) · [Especificaciones](specs/README.md)

El proyecto busca ayudar a las personas mayores a entender su actividad física reciente. Por ahora solo incluye una ruta de estado, una página provisional y una aplicación CDK sin recursos. Las funciones del producto y la demo siguen pendientes.

Entorno probado en Windows con PowerShell, Python 3.13.13, uv 0.12.3, Node.js 24.18.0 y npm 11.16.0. Ejecuta cada bloque desde la raíz en una terminal distinta. No se requieren credenciales de AWS.

## Backend

```powershell
cd backend
uv sync --locked --python 3.13
uv run --locked --python 3.13 pytest -q
uv run --locked --python 3.13 uvicorn main:app --app-dir src
```

Abre [GET /health](http://127.0.0.1:8000/health) para comprobar la respuesta `{"status":"ok"}`.

## Frontend

```powershell
cd frontend
npm ci --no-audit --no-fund
npm run typecheck
npm run build
npm run dev -- --host 127.0.0.1 --strictPort
```

Abre la página en [http://127.0.0.1:5173](http://127.0.0.1:5173). Detén cada servidor con Ctrl+C.

## Infraestructura

```powershell
cd infrastructure
npm ci --no-audit --no-fund
npm run build
```

Este paso solo compila TypeScript. El empaquetado y la ejecución en Linux ARM64 siguen pendientes de verificación.
