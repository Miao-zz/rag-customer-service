---
name: start-project
description: Start the frontend and backend servers. Use when the user asks to start, restart, or run the project.
disable-model-invocation: true
allowed-tools: Bash
---

Start the RAG customer service project:

1. Start the backend (FastAPI + Uvicorn):
   ```bash
   cd backend
   python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

2. Start the frontend (Vite + React):
   ```bash
   cd frontend
   npm run dev
   ```

Start backend first, then frontend. Frontend runs on port 3000, backend on port 8000. Vite proxies `/api` requests to the backend.

If ports are occupied, check and kill existing processes before starting.
