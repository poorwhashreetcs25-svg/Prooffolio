# 🎯 ProofFolio

[![React](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61dafb?style=for-the-badge&logo=react)](https://react.dev/)
[![Python](https://img.shields.io/badge/Backend-Python%20FastAPI-3776AB?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
[![Gemini](https://img.shields.io/badge/AI_Engine-Gemini_3.6_Flash-blue?style=for-the-badge&logo=google-gemini)](https://ai.google.dev/)
[![License](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

ProofFolio is an AI-powered skill-verification engine. It evaluates your profile (education, skills, projects) against a target career role to score your readiness, highlight matching/missing skills, layout a custom learning path, and suggest real-world target companies. 

Originally a single-file application, it is now structured into a **React (Vite) frontend** and a secure **Python (FastAPI) backend** to ensure API keys are protected.

---

## 🗺️ System Architecture

GitHub renders this flowchart interactively:

```mermaid
graph TD
    A[Client Browser] -->|POST /api/analyze| B[FastAPI Backend]
    B -->|Fetch Keys & Model| C[.env Config]
    B -->|Analyze Profile with Retries| D[Google Gemini API]
    D -->|Return Skill Assessment JSON| B
    B -->|Format & Send Report| A
    style A fill:#EEF1EC,stroke:#1E7A5F,stroke-width:2px
    style B fill:#1E7A5F,stroke:#0F1715,stroke-width:2px,color:#fff
    style D fill:#1A73E8,stroke:#0F1715,stroke-width:2px,color:#fff
```

---

## 🚀 Interactive Setup Guide

Select your setup environment below to view quick-start instructions:

<details>
<summary><b>🐍 Backend Setup (Python & FastAPI)</b></summary>

### Prerequisites
- Python 3.10 or higher installed.

### Commands

**1. Navigate and setup environment:**
```bash
cd backend
```

**2. Set up virtual environment:**
- **Windows (CMD):**
  ```cmd
  python -m venv venv
  call venv\Scripts\activate
  ```
- **macOS / Linux / Git Bash:**
  ```bash
  python3 -m venv venv
  source venv/bin/activate
  ```

**3. Install dependencies:**
```bash
pip install -r requirements.txt
```

**4. Create environment file:**
Copy `.env.example` to `.env` and fill in your Gemini API Key:
```bash
# Copy template
cp .env.example .env
```
Open `.env` and enter your key:
```env
GEMINI_API_KEY=your_actual_key_here
GEMINI_MODEL=gemini-3.6-flash
PORT=3001
```

**5. Start the FastAPI server:**
```bash
uvicorn app.main:app --reload --host 127.0.0.1 --port 3001
```
- Health Check: `http://localhost:3001/api/health`
- Interactive API docs (Swagger): `http://localhost:3001/docs`

</details>

<details>
<summary><b>💻 Frontend Setup (React & Vite)</b></summary>

### Prerequisites
- Node.js installed (v18+ recommended).

### Commands

**1. Navigate and install dependencies:**
```bash
cd frontend
npm install
```

**2. Start the development server:**
```bash
npm run dev
```

The frontend will run at **`http://localhost:5173`**. 
- Vite configures a proxy to automatically redirect all `/api/*` calls to the FastAPI backend running on port `3001`.

</details>

---

## 🛠️ Verification Engine API

### `POST /api/analyze`
Verifies profile content against target role expectations.

**Request Payload:**
```json
{
  "name": "Ajit",
  "role": "Python Backend Engineer",
  "edu": "B.Tech Computer Science",
  "skills": "Python, FastAPI, Postgres, Docker"
}
```

**Response Format:**
```json
{
  "report": {
    "skillScore": 85,
    "summary": "Verdict of readiness...",
    "matched": [{"skill": "FastAPI", "note": "Proven api design."}],
    "partial": [{"skill": "Docker", "note": "Basic containment."}],
    "missing": [{"skill": "CI/CD", "note": "No build pipeline."}],
    "careerMatches": [{"role": "FastAPI Dev", "fit": 90, "reason": "Excellent match."}],
    "learningPath": [{"title": "CI/CD Setup", "detail": "Add github actions."}],
    "suggestedCompanies": [{"name": "Postman", "reason": "High demand for API engineers."}]
  }
}
```

---

## 📈 Roadmap & Features

- [x] Converted legacy Express backend to performant **Python FastAPI**.
- [x] Swapped out deprecated model config with **Gemini 3.6 Flash**.
- [x] Integrated auto-retry & exponential backoff handler for Gemini 503/429 limits.
- [x] Built the **Suggested Target Companies** recommender engine.
- [ ] Add persistence (SQLite/PostgreSQL database to save verification reports).
- [ ] Support PDF resume parsing/upload.
