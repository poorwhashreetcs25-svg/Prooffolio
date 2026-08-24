import express from "express";
import cors from "cors";
import "dotenv/config";

const app = express();
const PORT = process.env.PORT || 3001;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || "gemini-2.0-flash";
const ALLOWED_ORIGIN = process.env.CORS_ORIGIN || "http://localhost:5173";

app.use(cors({ origin: ALLOWED_ORIGIN }));
app.use(express.json({ limit: "200kb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, hasApiKey: Boolean(GEMINI_API_KEY) });
});

const SYSTEM_PROMPT = `You are ProofFolio's AI skill-verification engine. Given a candidate profile and a target role, evaluate what is genuinely evidenced versus merely implied, and identify the gap against the role.
Respond with ONLY raw JSON, no markdown fences, no commentary, matching exactly this schema:
{
  "skillScore": <integer 0-100, overall readiness for the target role>,
  "summary": <one or two sentence plain-language verdict>,
  "matched": [{"skill": <string>, "note": <short evidence-based reason, under 15 words>}],
  "partial": [{"skill": <string>, "note": <short reason under 15 words>}],
  "missing": [{"skill": <string>, "note": <short reason under 15 words>}],
  "careerMatches": [{"role": <string>, "fit": <integer 0-100>, "reason": <short reason under 15 words>}],
  "learningPath": [{"title": <string, short action>, "detail": <one sentence, under 20 words>}]
}
Rules: 3-6 items each for matched/partial/missing. 2-3 careerMatches ordered by fit descending. 4-5 learningPath items ordered by priority. Be honest and specific — do not invent skills not implied by the profile.`;

function buildUserMessage({ name, role, edu, skills }) {
  return `Candidate name: ${name}
Target role: ${role}
Education: ${edu || "not provided"}
Skills / projects / certifications (as given by candidate):
${skills}`;
}

function validatePayload(body) {
  const errors = [];
  const name = (body.name || "").toString().trim().slice(0, 120) || "Candidate";
  const role = (body.role || "").toString().trim().slice(0, 200);
  const edu = (body.edu || "").toString().trim().slice(0, 300);
  const skills = (body.skills || "").toString().trim().slice(0, 4000);

  if (!role) errors.push("Target role is required.");
  if (!skills) errors.push("Skills / projects / certifications is required.");

  return { errors, clean: { name, role, edu, skills } };
}

function extractJson(text) {
  let raw = text.trim();
  raw = raw
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/, "")
    .replace(/```\s*$/, "");
  return JSON.parse(raw);
}

app.post("/api/analyze", async (req, res) => {
  if (!GEMINI_API_KEY) {
    return res.status(500).json({ error: "Server is missing GEMINI_API_KEY. Set it in backend/.env." });
  }

  const { errors, clean } = validatePayload(req.body || {});
  if (errors.length) {
    return res.status(400).json({ error: errors.join(" ") });
  }

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${GEMINI_API_KEY}`;
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: "user", parts: [{ text: buildUserMessage(clean) }] }],
        generationConfig: {
          maxOutputTokens: 1200,
          responseMimeType: "application/json",
        },
      }),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      return res.status(502).json({ error: `Verification engine returned status ${response.status}.`, detail });
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("");
    if (!text) {
      return res.status(502).json({ error: "No readable response from the verification engine." });
    }

    let report;
    try {
      report = extractJson(text);
    } catch (e) {
      return res.status(502).json({ error: "Could not parse the verification report." });
    }

    return res.json({ report });
  } catch (err) {
    console.error("analyze error:", err);
    return res.status(500).json({ error: "Unexpected server error while verifying the profile." });
  }
});

app.listen(PORT, () => {
  console.log(`ProofFolio backend listening on http://localhost:${PORT}`);
  if (!GEMINI_API_KEY) {
    console.warn("WARNING: GEMINI_API_KEY is not set. Create backend/.env with GEMINI_API_KEY=your-key-here");
  }
});
