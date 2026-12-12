function SkillCards({ list, cls }) {
  if (!list || !list.length) return <p className="helptext">None flagged.</p>;
  const badge = cls === "matched" ? "✓" : cls === "partial" ? "~" : "✕";
  return list.map((item, i) => (
    <div className="skill-card" key={i}>
      <div className="badge">{badge}</div>
      <div className="sname">{item.skill || ""}</div>
      <div className="snote">{item.note || ""}</div>
    </div>
  ));
}

export default function Results({ report, name, role, onRestart }) {
  const score = Math.max(0, Math.min(100, Math.round(report.skillScore || 0)));

  return (
    <div className="results active">
      <div className="score-row">
        <div className="score-stamp">
          <div className="score-num">{score}</div>
          <div className="score-lbl">READY %</div>
        </div>
        <div className="score-copy">
          <h3>
            {name} → {role}
          </h3>
          <p>{report.summary || "Verification complete based on the evidence provided."}</p>
        </div>
      </div>

      <div className="skill-cols">
        <div className="skill-col matched">
          <h4>✓ Matched</h4>
          <SkillCards list={report.matched} cls="matched" />
        </div>
        <div className="skill-col partial">
          <h4>~ Partially Matched</h4>
          <SkillCards list={report.partial} cls="partial" />
        </div>
        <div className="skill-col missing">
          <h4>✕ Missing</h4>
          <SkillCards list={report.missing} cls="missing" />
        </div>
      </div>

      <div className="subhead-inline">Recommended learning path</div>
      <div className="path-list">
        {(report.learningPath || []).map((step, i) => (
          <div className="path-item" key={i}>
            <div className="path-num"></div>
            <div>
              <h5>{step.title || ""}</h5>
              <p>{step.detail || ""}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="subhead-inline">Career matches</div>
      <div className="career-grid">
        {(report.careerMatches || []).map((c, i) => (
          <div className="career-card" key={i}>
            <div className="role">{c.role || ""}</div>
            <div className="fit-bar">
              <span style={{ width: `${Math.max(0, Math.min(100, c.fit || 0))}%` }}></span>
            </div>
            <div className="fitnum">{Math.round(c.fit || 0)}% fit</div>
            <div className="reason">{c.reason || ""}</div>
          </div>
        ))}
      </div>

      {(report.suggestedCompanies || []).length > 0 && (
        <>
          <div className="subhead-inline">Suggested target companies</div>
          <div className="career-grid" style={{ marginBottom: "20px" }}>
            {report.suggestedCompanies.map((comp, i) => (
              <div
                className="career-card"
                key={i}
                style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}
              >
                <div>
                  <div className="role" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span
                      style={{
                        width: "24px",
                        height: "24px",
                        borderRadius: "50%",
                        backgroundColor: "var(--verify-bright)",
                        color: "#08120F",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: "bold",
                        fontSize: "0.8rem",
                      }}
                    >
                      {(comp.name || "C")[0].toUpperCase()}
                    </span>
                    {comp.name || ""}
                  </div>
                  <div className="reason" style={{ marginTop: "10px", minHeight: "36px" }}>
                    {comp.reason || ""}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <div className="restart-row">
        <button className="btn-link" onClick={onRestart}>
          Run another verification
        </button>
      </div>
    </div>
  );
}
