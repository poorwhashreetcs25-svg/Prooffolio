import { useState } from "react";

export default function Hero({ onGetVerified }) {
  const [verified, setVerified] = useState(false);

  return (
    <section className="hero">
      <div className="wrap hero-grid">
        <div>
          <div className="eyebrow">Verified Skill Intelligence &amp; Employability</div>
          <h1>
            Every résumé runs on <em>the honour system.</em>
          </h1>
          <p className="lede">
            A candidate writes "proficient in Python" and nothing checks it at the point of
            claim. ProofFolio analyzes what you've actually done, verifies it against a real
            role, and shows you exactly what's left to prove.
          </p>
          <div className="hero-actions">
            <button className="btn-primary" onClick={onGetVerified}>
              Get Verified →
            </button>
            <button
              className="btn-ghost"
              onClick={() => document.getElementById("problem").scrollIntoView()}
            >
              See the problem
            </button>
          </div>
        </div>
        <div className="stamp-stage">
          <div
            className={`stamp${verified ? " verified" : ""}`}
            onMouseEnter={() => setVerified(true)}
            onMouseLeave={() => setVerified(false)}
          >
            <div className="stamp-text">
              <span className="status">{verified ? "VERIFIED" : "CLAIMED"}</span>
              {verified ? "evidence checked" : "not yet verified"}
            </div>
          </div>
          <div className="stamp-caption">hover to inspect</div>
        </div>
      </div>
    </section>
  );
}
