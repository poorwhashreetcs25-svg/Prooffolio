# ProofFolio - AI Skill-Verification and Career Readiness Engine

## Problem Statement
Students and early-career job seekers often struggle to know whether their current projects, coursework, and skills actually meet the expectations of a specific job role. At the same time, recruiters have no fast way to separate genuinely evidenced skills from resume keywords without running a full technical interview. Because of this gap in self-awareness and verification, students end up spending study time on generic courses instead of targeting the exact skills required to get hired.

## Description
ProofFolio is a web application that evaluates a candidate's real evidence—projects, certifications, education, and technical skills—against a target job role. A React frontend collects the candidate's profile and sends it to a Python FastAPI backend, keeping the AI API key secure on the server side. The backend queries the Google Gemini API with a structured verification prompt and returns a detailed JSON assessment showing an overall readiness score, matched and missing skills, a prioritized learning roadmap, alternate career matches, and suggested target companies.

## Key Features
- Guided profile intake form for target role, education, skills, projects, and certifications
- Overall readiness percentage score (0-100%) with an honest plain-language summary
- Three-column skill audit separating Matched, Partially Matched, and Missing skills with evidence notes
- Prioritized step-by-step learning path to close identified skill gaps
- Alternate career role recommendations ranked by percentage fit
- Suggested target companies that actively hire for the chosen role
- Server-side Gemini API integration with automatic retry handling for temporary rate or demand limits

## Technologies Used
- Frontend: React, Vite, CSS3
- Backend: Python, FastAPI, Uvicorn, HTTPX, python-dotenv
- AI Engine: Google Gemini API (`gemini-3.6-flash`)

## Tools Used
- Visual Studio Code
- Git and GitHub
- Windows Command Prompt / PowerShell
- FastAPI Swagger Docs (API testing)

## Team Members
| Name | Roll Number | Role |
|---------------|-------------|--------------------|
| Poorwha shree T | 7376XXXXX01 | Team lead, backend |
| Nethra | 7376XXXXX02 | Frontend |
| Afrin | 7376XXXXX03 | Prompt & API testing |
| Varshini | 7376XXXXX04 | UI design, docs |

## How to Run
1. Clone the repository:
   `git clone https://github.com/poorwhashreetcs25-svg/Prooffolio.git`
2. Start the backend:
   ```cmd
   cd Prooffolio\backend
   python -m venv venv
   call venv\Scripts\activate
   pip install -r requirements.txt
