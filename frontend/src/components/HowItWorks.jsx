const STEPS = [
  { fnum: "01", title: "Collect", desc: "Resume, education, certifications, and interests." },
  { fnum: "02", title: "Analyze", desc: "AI reads what's actually evidenced, not just claimed." },
  { fnum: "03", title: "Find Gaps", desc: "Match, partial-match, or flag missing against the target role." },
  { fnum: "04", title: "Recommend", desc: "Career fits and a prioritized learning path." },
  { fnum: "05", title: "Improve", desc: "Re-verify as new skills get proven." },
];

export default function HowItWorks() {
  return (
    <section
      className="block"
      id="how"
      style={{
        background: "var(--paper-dim)",
        borderTop: "1px solid rgba(15,23,21,0.08)",
        borderBottom: "1px solid rgba(15,23,21,0.08)",
      }}
    >
      <div className="wrap">
        <div className="section-head">
          <div className="kicker">Core Flow</div>
          <h2>From claim to proof, in five steps</h2>
          <p>The same pipeline runs every time you submit a profile — this is the actual sequence, not decoration.</p>
        </div>
        <div className="flow">
          {STEPS.map((s) => (
            <div className="flow-step" key={s.fnum}>
              <div className="fnum">{s.fnum}</div>
              <h4>{s.title}</h4>
              <p>{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
