import { useEffect, useRef, useState } from "react";
import { analyzeProfile } from "../api";
import ComboInput from "./ComboInput";
import Results from "./Results";
import { EDUCATION_GROUPS, JOB_ROLE_GROUPS } from "../data/profileOptions";

const TITLES = {
  1: ["Step 1 of 2 — Your profile", "This drives the gap analysis. Be as specific as your real resume would be."],
  2: ["Running the analysis", "Sit tight — comparing your evidence against the target role."],
  3: ["Your verification report", "Matched, partial, and missing skills for the role you chose."],
};

const ANALYZE_LINES = [
  "extracting skills from profile…",
  "standardizing skill terms…",
  "comparing against role requirements…",
  "scoring readiness…",
];

export default function VerifyTool() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ name: "", role: "", edu: "", skills: "" });
  const [analyzeLine, setAnalyzeLine] = useState(ANALYZE_LINES[0]);
  const [error, setError] = useState(null);
  const [report, setReport] = useState(null);
  const [submitted, setSubmitted] = useState({ name: "", role: "" });
  const timerRef = useRef(null);

  useEffect(() => () => clearInterval(timerRef.current), []);

  function updateField(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function goToAnalyze() {
    const name = form.name.trim() || "Candidate";
    const role = form.role.trim();
    const edu = form.edu.trim();
    const skills = form.skills.trim();

    if (!role || !skills) {
      alert("Add at least a target role and your skills/projects — the engine needs something to verify.");
      return;
    }

    setError(null);
    setStep(2);
    let li = 0;
    timerRef.current = setInterval(() => {
      li = (li + 1) % ANALYZE_LINES.length;
      setAnalyzeLine(ANALYZE_LINES[li]);
    }, 900);

    try {
      const result = await analyzeProfile({ name, role, edu, skills });
      clearInterval(timerRef.current);
      setReport(result);
      setSubmitted({ name, role });
      setStep(3);
    } catch (err) {
      clearInterval(timerRef.current);
      setError(err && err.message ? err.message : "unknown error");
    }
  }

  function restartTool() {
    setError(null);
    setStep(1);
  }

  const [title, sub] = TITLES[step];

  return (
    <section className="block" id="verify">
      <div className="wrap">
        <div className="section-head">
          <div className="kicker">Skill Verification Engine</div>
          <h2>Get verified</h2>
          <p>
            Tell ProofFolio about yourself and the role you're aiming for. The engine below is
            live — it runs the actual AI skill-analysis step from the platform.
          </p>
        </div>

        <div className="tool">
          <div className="tool-inner">
            <div className="tool-head">
              <div>
                <h2>{title}</h2>
                <p>{sub}</p>
              </div>
              <div className="progress-track">
                <div className={`progress-dot${step >= 1 ? " on" : ""}`}></div>
                <div className={`progress-dot${step >= 2 ? " on" : ""}`}></div>
                <div className={`progress-dot${step >= 3 ? " on" : ""}`}></div>
              </div>
            </div>

            {/* STEP 1: profile */}
            <div className={`step${step === 1 ? " active" : ""}`}>
              <div className="field-row">
                <div className="field">
                  <label>Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Ananya Rajan"
                    value={form.name}
                    onChange={(e) => updateField("name", e.target.value)}
                  />
                </div>
                <div className="field">
                  <label>Target Role</label>
                  <ComboInput
                    ariaLabel="Target Role"
                    placeholder="Choose from list or type any role (e.g. Backend Developer)"
                    value={form.role}
                    onChange={(val) => updateField("role", val)}
                    groups={JOB_ROLE_GROUPS}
                  />
                </div>
              </div>
              <div className="field">
                <label>Education</label>
                <ComboInput
                  ariaLabel="Education"
                  placeholder="Choose from list or type your degree (e.g. B.Tech CSE, final year)"
                  value={form.edu}
                  onChange={(val) => updateField("edu", val)}
                  groups={EDUCATION_GROUPS}
                />
              </div>
              <div className="field">
                <label>Skills, Projects &amp; Certifications</label>
                <textarea
                  rows={5}
                  placeholder="Paste from your resume — skills, tools, projects you've built, courses or certifications completed. The more concrete, the more accurate the verification."
                  value={form.skills}
                  onChange={(e) => updateField("skills", e.target.value)}
                />
                <div className="helptext">
                  Example: "Python, basic SQL. Built a to-do app in React. Completed an NPTEL
                  course on DBMS. No internship yet."
                </div>
              </div>
              <div className="step-actions">
                <span></span>
                <button className="btn-primary" onClick={goToAnalyze}>
                  Analyze my profile →
                </button>
              </div>
            </div>

            {/* STEP 2: analyzing */}
            <div className={`step${step === 2 ? " active" : ""}`}>
              <div className="analyzing">
                <div className="spinner"></div>
                <h3>Verifying against the role</h3>
                <p className="mono">{analyzeLine}</p>
                <div className="scan-line"></div>
              </div>
              {error && (
                <>
                  <div className="err-box">
                    The verification engine could not complete the analysis ({error}). Please
                    try again in a moment.
                  </div>
                  <div className="step-actions">
                    <button className="btn-link" onClick={() => setStep(1)}>
                      Back to profile
                    </button>
                    <button className="btn-primary" onClick={goToAnalyze}>
                      Retry
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* STEP 3: results */}
            <div className={`step${step === 3 ? " active" : ""}`}>
              {report && (
                <Results report={report} name={submitted.name} role={submitted.role} onRestart={restartTool} />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
