from contextlib import asynccontextmanager
import json
import os
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import httpx

load_dotenv(override=True)

PORT = int(os.getenv("PORT", 3001))
CORS_ORIGIN = os.getenv("CORS_ORIGIN", "http://localhost:5173")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
MODEL = os.getenv("GEMINI_MODEL", "gemini-3.1-flash-lite")
FALLBACK_MODELS = ["gemini-3.1-flash-lite", "gemini-3.5-flash-lite", "gemini-3.5-flash"]
NO_THINKING_MODELS = {"gemini-3.1-flash-lite", "gemini-3.5-flash"}

http_client: httpx.AsyncClient | None = None


@asynccontextmanager
async def lifespan(_: FastAPI):
    global http_client
    http_client = httpx.AsyncClient(timeout=15.0)
    try:
        yield
    finally:
        await http_client.aclose()
        http_client = None


app = FastAPI(lifespan=lifespan)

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


SYSTEM_PROMPT = """You are ProofFolio's AI skill-verification engine. Evaluate what is genuinely evidenced versus merely implied against the target role.
Return ONLY raw JSON matching this schema:
{
  "skillScore": <integer 0-100>,
  "summary": <1-2 sentence verdict>,
  "matched": [{"skill": <string>, "note": <under 12 words>}],
  "partial": [{"skill": <string>, "note": <under 12 words>}],
  "missing": [{"skill": <string>, "note": <under 12 words>}],
  "careerMatches": [{"role": <string>, "fit": <integer 0-100>, "reason": <under 12 words>}],
  "learningPath": [{"title": <short action>, "detail": <under 16 words>}],
  "suggestedCompanies": [{"name": <real company>, "reason": <under 12 words>}]
}
Rules: 3-5 items each for matched/partial/missing. 2-3 careerMatches ordered by fit descending. 3-4 learningPath items ordered by priority. 3 well-known real suggestedCompanies hiring for the target role. Be honest and specific; do not invent skills.
"""


def build_user_message(data: dict) -> str:
    return (
        f"Candidate name: {data.get('name', 'Candidate')}\n"
        f"Target role: {data.get('role', '')}\n"
        f"Education: {data.get('edu', 'not provided')}\n"
        f"Skills / projects / certifications:\n{data.get('skills', '')}"
    )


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
        raise HTTPException(
            status_code=500,
            detail="Server is missing GEMINI_API_KEY. Set it in backend/.env.",
        )
    errors, clean = validate_payload(payload)
    if errors:
        raise HTTPException(status_code=400, detail=" ".join(errors))
    user_msg = build_user_message(clean)

    models_to_try = list(dict.fromkeys([MODEL, *FALLBACK_MODELS]))
    client = http_client or httpx.AsyncClient(timeout=15.0)
    resp = None

    try:
        for model_name in models_to_try:
            gen_config = {
                "maxOutputTokens": 2048,
                "temperature": 0.4,
                "responseMimeType": "application/json",
            }
            if model_name in NO_THINKING_MODELS:
                gen_config["thinkingConfig"] = {"thinkingBudget": 0}

            request_body = {
                "system_instruction": {"parts": [{"text": SYSTEM_PROMPT}]},
                "contents": [{"role": "user", "parts": [{"text": user_msg}]}],
                "generationConfig": gen_config,
            }
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent?key={GEMINI_API_KEY}"
            try:
                resp = await client.post(
                    url,
                    headers={"Content-Type": "application/json"},
                    json=request_body,
                )
                if resp.status_code == 200:
                    break
                print(f"{model_name} failed with {resp.status_code}; trying fallback.")
            except httpx.RequestError as e:
                print(f"{model_name} request error: {e}")
                resp = None
    finally:
        if client is not http_client:
            await client.aclose()

    if not resp or resp.status_code != 200:
        detail = resp.text if resp else "Timed out or no response"
        print(
            f"Gemini API error: {resp.status_code if resp else 'N/A'} - {detail}"
        )
        raise HTTPException(
            status_code=502,
            detail=f"Verification engine returned status {resp.status_code if resp else '504'}.",
        )

    data = resp.json()

    try:
        candidates = data.get("candidates", [])
        if not candidates:
            raise HTTPException(
                status_code=502, detail="No response from the verification engine."
            )
        parts = candidates[0].get("content", {}).get("parts", [])
        text = parts[0].get("text", "") if parts else ""
    except (IndexError, KeyError):
        raise HTTPException(
            status_code=502,
            detail="No readable response from the verification engine.",
        )

    if not text:
        raise HTTPException(
            status_code=502, detail="Empty response from the verification engine."
        )

    try:
        report = extract_json(text)
    except Exception as e:
        print(f"JSON parse error: {e}\nRaw text: {text}")
        raise HTTPException(
            status_code=502, detail="Could not parse the verification report."
        )

    return {"report": report}
