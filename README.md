# ProofFolio - AI Skill-Verification and Career Readiness Engine

## Problem Statement
Students and early-career job seekers often struggle to judge whether their actual projects, coursework, and technical skills meet the requirements of a specific job role. At the same time, recruiters lack a fast way to tell genuinely evidenced skills apart from keywords on a resume before conducting a full technical interview. Without clear feedback on what is verified versus missing, learners waste time on generic courses instead of fixing the exact gaps holding back their employability.

## Description
ProofFolio is a full-stack web application that audits a candidate's real evidence—projects, certifications, education, and skills—against a target job role. On the React (Vite) frontend, users can either pick from comprehensive categorized lists of job roles and educational qualifications or type their own custom entries. Requests are sent through Vite's proxy to a Python FastAPI backend that keeps the Google Gemini API key secure on the server side, calls `gemini-3.1-flash-lite` with persistent connection pooling and automatic fallback models, and returns a structured verification report with readiness scores, skill breakdowns, career matches, a prioritized learning roadmap, and suggested hiring companies.

## Key Features
- Searchable Target Role and Education dropdowns covering major career domains and degree programs, with full support for custom typed entries
- Guided profile intake form for capturing concrete projects, coursework, certifications, and technical skills
- Evidence-based readiness score (0-100%) paired with a concise plain-language verdict
- Three-column skill audit separating Matched, Partially Matched, and Missing skills with short evidence notes
- Prioritized step-by-step learning path tailored to close missing skill gaps
- Adjacent career matches ranked by percentage fit and Suggested Target Companies that hire for the target role
- Fast server-side Gemini API integration (`gemini-3.1-flash-lite`) with persistent HTTP connection pooling and automatic fallback across Flash models

## Technologies Used
- Frontend: React, Vite, HTML5, CSS3
- Backend: Python, FastAPI, Uvicorn, HTTPX, python-dotenv
- AI Engine: Google Gemini API (`gemini-3.1-flash-lite`, `gemini-3.5-flash-lite`, `gemini-3.5-flash`)

## Tools Used
- Visual Studio Code
- Git and GitHub
- Windows Command Prompt / PowerShell
- Oxlint (Frontend linting) and FastAPI Swagger UI (API testing)

## Team Members
| Name | Roll Number | Role |
|-----------------|--------------|-------------------------------------------------|
| Poorwha shree T | 7376251CS332 | Team Lead, Backend & Gemini API Integration |
| Karunya N | 7376252IT211 | Frontend Development (React & Vite) |
| Lekasri S | 7376252IT227 | UI/UX Design & Searchable Comboboxes |
| JANATHUL AFRIN J | 7376251CS225 | Prompt Engineering & Skill Verification Logic |
| SRIVARSHINI V | 7376251CS420 | API Testing, Fallbacks & Performance Tuning |
| NETRA R | 7376251CS315 | Results Dashboard, Company Suggestions & Docs |

## How to Run
1. Clone the repository and open the project folder:
   ```cmd
   git clone https://github.com/poorwhashreetcs25-svg/Prooffolio.git
   cd Prooffolio
   ```
   *(If you downloaded the ZIP instead, extract it and open the `Prooffolio-main` folder.)*
2. Set up the backend dependencies (Python 3.10+ required):
   - **Windows (Command Prompt):**
     ```cmd
     cd Prooffolio-main/backend
     "%LOCALAPPDATA%\Python\bin\python.exe" -m venv venv
     call venv\Scripts\activate
     python -m pip install --upgrade pip
     python -m pip install -r requirements.txt
     ```
     *(If Python is installed in a different location or already on PATH, use `python -m venv venv` or `py -m venv venv`. Using `python -m pip` and `python -m uvicorn` avoids Windows Device Guard blocking `.exe` shims inside `venv\Scripts`.)*
   - **macOS / Linux:**
     ```bash
     cd Prooffolio-main/backend
     python3 -m venv venv
     source venv/bin/activate
     python -m pip install --upgrade pip
     python -m pip install -r requirements.txt
     ```
3. Copy `backend\.env.example` to `backend\.env` (`cp backend/.env.example backend/.env` on macOS/Linux) and add your `GEMINI_API_KEY`.
4. Start the FastAPI backend server:
   ```cmd
   python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 3001
   ```
5. In a second terminal inside the project root (`Prooffolio` or `Prooffolio-main`), install and start the frontend (Node.js 18+ required):
   ```cmd
   cd Prooffolio-main/frontend
   npm install
   npm run dev
   ```
6. Open `http://localhost:5173` in your browser.
