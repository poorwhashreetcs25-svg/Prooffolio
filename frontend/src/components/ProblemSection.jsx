const GAPS = [
  {
    idx: "GAP 01",
    title: "Self-Awareness Gap",
    desc: "Students can't objectively judge their own skill level against what a specific target role actually requires.",
  },
  {
    idx: "GAP 02",
    title: "Trust Gap",
    desc: "Recruiters and platforms have no fast, scalable way to verify a claimed skill short of a full technical interview.",
  },
  {
    idx: "GAP 03",
    title: "Direction Gap",
    desc: "Without clarity on the first two gaps, study time goes into generic courses disconnected from the real market.",
  },
];

export default function ProblemSection() {
  return (
    <section className="block" id="problem">
      <div className="wrap">
        <div className="section-head">
          <div className="kicker">The Employability Problem</div>
          <h2>Three gaps, and each compounds the next</h2>
          <p>Fixing only one still leaves a student stuck. ProofFolio was built to close all three at once.</p>
        </div>
        <div className="gap-grid">
          {GAPS.map((g) => (
            <div className="gap-card" key={g.idx}>
              <div className="idx">{g.idx}</div>
              <h3>{g.title}</h3>
              <p>{g.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
