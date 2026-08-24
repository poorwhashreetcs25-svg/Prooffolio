# ProofFolio — React frontend + Node/Express backend

Converted from the original single-file `proofolio.html`. Same design, same copy,
same skill-verification tool — now split into a real frontend and a real backend so
the Gemini API key never touches the browser.

```
proofolio-app/
  backend/    Express API — proxies the verification call to Gemini
  frontend/   React (Vite) app — same UI/CSS as the original HTML
```

## Why a backend at all?

The original file called the AI provider directly from client-side JavaScript.
That only works inside Claude's own artifact sandbox (which injects the key for you).
In a real browser it would either fail (no key) or leak your key to anyone who opens
dev tools. The backend now holds the key server-side and exposes one endpoint,
`POST /api/analyze`, that the frontend calls instead.

## 1. Backend setup

```bash
cd backend
npm install
cp .env.example .env
# edit .env and paste your real key:
#   GEMINI_API_KEY=your-gemini-api-key-here
npm run dev
```

Runs on **http://localhost:3001**. Health check: `GET /api/health`.

## 2. Frontend setup

```bash
cd frontend
npm install
npm run dev
```

Runs on **http://localhost:5173**. In dev, Vite proxies any `/api/*` request to the
backend (see `vite.config.js`), so the two just work together with no extra config.

## 3. Use it

Open http://localhost:5173, scroll to "Get Verified", fill in a target role and some
skills/projects, and submit. The frontend calls your backend, your backend calls
Gemini, and the result renders in the same scorecard/skill-columns/career-match
layout as the original page.

## Production notes

- Set `CORS_ORIGIN` in `backend/.env` to your deployed frontend's real origin.
- Build the frontend with `npm run build` (outputs to `frontend/dist`) and serve it
  from any static host or from Express itself.
- Never commit `.env` — it's already gitignored.
