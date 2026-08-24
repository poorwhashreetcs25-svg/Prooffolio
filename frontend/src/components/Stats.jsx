const STATS = [
  { num: "75%+", label: "of resumes never reach a human reviewer" },
  { num: "0", label: "verification steps before a skill claim is trusted" },
  { num: "3", label: "compounding gaps this creates for students" },
];

export default function Stats() {
  return (
    <section className="stats">
      <div className="wrap stats-grid">
        {STATS.map((s) => (
          <div className="stat" key={s.label}>
            <div className="num flag">{s.num}</div>
            <p>{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
