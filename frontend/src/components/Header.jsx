export default function Header({ onGetVerified }) {
  return (
    <header>
      <div className="wrap navbar">
        <div className="logo">
          <span className="mark">P</span>PROOFFOLIO
        </div>
        <nav className="navlinks">
          <a href="#problem">The Problem</a>
          <a href="#how">How It Works</a>
          <a href="#verify">Get Verified</a>
        </nav>
        <button className="nav-cta" onClick={onGetVerified}>
          Get Verified
        </button>
      </div>
    </header>
  );
}
