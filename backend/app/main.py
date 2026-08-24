import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import httpx
import json
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()

# Load env vars
PORT = int(os.getenv("PORT", 3001))
CORS_ORIGIN = os.getenv("CORS_ORIGIN", "http://localhost:5173")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
MODEL = os.getenv("GEMINI_MODEL", "gemini-3.6-flash")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[CORS_ORIGIN],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/health")
async def health():
    return {"ok": True, "hasApiKey": bool(GEMINI_API_KEY)}

SYSTEM_PROMPT = """You are ProofFolio's AI skill-verification engine. Given a candidate profile and a target role, evaluate what is genuinely evidenced versus merely implied, and identify the gap against the role.
Respond with ONLY raw JSON, no markdown fences, no commentary, matching exactly this schema:
{
  "skillScore": <integer 0-100, overall readiness for the target role>,
  "summary": <one or two sentence plain-language verdict>,
  "matched": [{"skill": <string>, "note": <short evidence-based reason, under 15 words>}],
  "partial": [{"skill": <string>, "note": <short reason under 15 words>}],
  "missing": [{"skill": <string>, "note": <short reason under 15 words>}],
  "careerMatches": [{"role": <string>, "fit": <integer 0-100>, "reason": <short reason under 15 words>}],
  "learningPath": [{"title": <string, short action>, "detail": <one sentence, under 20 words>}],
  "suggestedCompanies": [{"name": <string, actual well-known company>, "reason": <short reason under 15 words>}]
}
Rules: 3-6 items each for matched/partial/missing. 2-3 careerMatches ordered by fit descending. 4-5 learningPath items ordered by priority. 3 suggestedCompanies that are actual, real-world, well-known companies known to hire for this target role (e.g., Stripe, Netflix, Uber, Airbnb, Microsoft, etc.). Be honest and specific - do not invent skills not implied by the profile.
"""

def build_user_message(data: dict) -> str:
    return f"Candidate name: {data.get('name','Candidate')}\nTarget role: {data.get('role','')}\nEducation: {data.get('edu','not provided')}\nSkills / projects / certifications:\n{data.get('skills','')}"

def validate_payload(body: dict):
    errors = []
    name = (body.get("name", "") or "").strip()[:120] or "Candidate"
    role = (body.get("role", "") or "").strip()[:200]
    edu = (body.get("edu", "") or "").strip()[:300]
    skills = (body.get("skills", "") or "").strip()[:4000]
    if not role:
        errors.append("Target role is required.")
    if not skills:
        errors.append("Skills / projects / certifications is required.")
    return errors, {"name": name, "role": role, "edu": edu, "skills": skills}

def extract_json(text: str) -> dict:
    """Strip markdown fences and parse JSON."""
    raw = text.strip()
    raw = raw.removeprefix("```json").removeprefix("```").removesuffix("```").strip()
    return json.loads(raw)

@app.post("/api/analyze")
async def analyze(payload: dict):
    if not GEMINI_API_KEY:
        raise HTTPException(status_code=500, detail="Server is missing GEMINI_API_KEY. Set it in backend/.env.")
    errors, clean = validate_payload(payload)
    if errors:
        raise HTTPException(status_code=400, detail=" ".join(errors))
    user_msg = build_user_message(clean)

    import asyncio

    # Call Gemini API with retries for temporary 503 or 429 errors
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent?key={GEMINI_API_KEY}"
    request_body = {
        "system_instruction": {
            "parts": [{"text": SYSTEM_PROMPT}]
        },
        "contents": [
            {
                "role": "user",
                "parts": [{"text": user_msg}]
            }
        ],
        "generationConfig": {
            "maxOutputTokens": 4096,
            "temperature": 0.7,
        }
    }

    max_retries = 3
    retry_delay = 1.5  # seconds
    resp = None

    for attempt in range(max_retries):
        try:
            async with httpx.AsyncClient(timeout=60.0) as client:
                resp = await client.post(
                    url,
                    headers={"Content-Type": "application/json"},
                    json=request_body,
                )
            if resp.status_code == 200:
                break
            elif resp.status_code in (429, 503) and attempt < max_retries - 1:
                print(f"Gemini API returned {resp.status_code}. Retrying in {retry_delay}s... (Attempt {attempt+1}/{max_retries})")
                await asyncio.sleep(retry_delay)
                retry_delay *= 2  # Exponential backoff
            else:
                break
        except httpx.RequestError as e:
            if attempt < max_retries - 1:
                print(f"Gemini API request error: {e}. Retrying in {retry_delay}s... (Attempt {attempt+1}/{max_retries})")
                await asyncio.sleep(retry_delay)
                retry_delay *= 2
            else:
                raise HTTPException(status_code=502, detail=f"Failed to connect to verification engine: {e}")

    if not resp or resp.status_code != 200:
        detail = resp.text if resp else "No response"
        print(f"Gemini API error after retries: {resp.status_code if resp else 'N/A'} - {detail}")
        raise HTTPException(status_code=502, detail=f"Verification engine returned status {resp.status_code if resp else 'unknown'}.")

    data = resp.json()

    # Extract text from Gemini response
    try:
        candidates = data.get("candidates", [])
        if not candidates:
            raise HTTPException(status_code=502, detail="No response from the verification engine.")
        parts = candidates[0].get("content", {}).get("parts", [])
        text = parts[0].get("text", "") if parts else ""
    except (IndexError, KeyError):
        raise HTTPException(status_code=502, detail="No readable response from the verification engine.")

    if not text:
        raise HTTPException(status_code=502, detail="Empty response from the verification engine.")

    try:
        report = extract_json(text)
    except Exception as e:
        print(f"JSON parse error: {e}\nRaw text: {text}")
        raise HTTPException(status_code=502, detail="Could not parse the verification report.")

    return {"report": report}
