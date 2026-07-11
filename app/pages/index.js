import { useState, useEffect } from "react";
import Head from "next/head";
import { TEAMS, API_URL } from "../lib/predictor";

const teamList = Object.keys(TEAMS).sort();

const LOADING_MSGS = [
  "⚙️  Firing up the model...",
  "📊  Crunching FIFA rankings...",
  "🧠  Running neural network...",
  "⚽  Calculating probabilities...",
  "🛜  Waking up the server — almost there...",
  "⏳  Free tier servers sleep between requests...",
  "🔄  Still calculating, hang tight...",
];

function ProbBar({ label, prob, color, highlight }) {
  const pct = (prob * 100).toFixed(1);
  return (
    <div className={`prob-row ${highlight ? "highlighted" : ""}`}>
      <span className="prob-label">{label}</span>
      <div className="bar-track">
        <div
          className="bar-fill"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
      <span className="prob-value">{pct}%</span>
    </div>
  );
}

function StatBadge({ label, a, b }) {
  const aWins = parseFloat(a) < parseFloat(b);
  return (
    <div className="stat-badge">
      <span className={`stat-val ${!aWins ? "stat-better" : "stat-worse"}`}>{a}</span>
      <span className="stat-label">{label}</span>
      <span className={`stat-val ${aWins ? "stat-better" : "stat-worse"}`}>{b}</span>
    </div>
  );
}

export default function Home() {
  const [teamA, setTeamA] = useState("Brazil");
  const [teamB, setTeamB] = useState("Argentina");
  const [neutral, setNeutral] = useState(true);
  const [result, setResult]   = useState(null);
  const [animating, setAnimating] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState(0);
  const [slowLoad, setSlowLoad]   = useState(false);

  async function callAPI(a, b, isNeutral) {
    const ta = TEAMS[a];
    const tb = TEAMS[b];
    const res = await fetch(`${API_URL}/predict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        home_rank: ta.rank,
        home_pts:  ta.pts,
        away_rank: tb.rank,
        away_pts:  tb.pts,
        neutral:   isNeutral,
      }),
    });
    const data = await res.json();
    const maxProb = Math.max(data.home_win, data.draw, data.away_win);
    return {
      homeWin:    data.home_win,
      draw:       data.draw,
      awayWin:    data.away_win,
      winner:     data.home_win === maxProb ? a
                : data.away_win === maxProb ? b
                : "Draw",
      teamAStats: ta,
      teamBStats: tb,
      ptsDiff:    Math.abs(ta.pts - tb.pts).toFixed(0),
    };
  }

  async function handlePredict() {
    if (teamA === teamB) return;
    setAnimating(true);
    setResult(null);
    setLoadingMsg(0);
    const msgs = [0, 1, 2, 3];
    let i = 0;
    const interval = setInterval(() => {
      i = (i + 1) % msgs.length;
      setLoadingMsg(i);
    }, 1400);
    const slowTimer = setTimeout(() => setSlowLoad(true), 5000);
    const r = await callAPI(teamA, teamB, neutral);
    clearInterval(interval);
    clearTimeout(slowTimer);
    setSlowLoad(false);
    setResult(r);
    setAnimating(false);
  }

  useEffect(() => {
    // Wake the server immediately on page load
    fetch(`${API_URL}/`).catch(() => {});

    // Keep server warm — ping every 14 minutes so it never sleeps
    const keepAlive = setInterval(() => {
      fetch(`${API_URL}/`).catch(() => {});
    }, 14 * 60 * 1000);

    // Run default prediction once server is warm
    setTimeout(() => {
      callAPI("Brazil", "Argentina", true).then(setResult);
    }, 2000);

    return () => clearInterval(keepAlive);
  }, []);

  const maxProb = result
    ? Math.max(result.homeWin, result.draw, result.awayWin)
    : 0;

  return (
    <>
      <Head>
        <title>ScoreNet — FIFA Match Predictor</title>
        <meta name="description" content="Predict international football match outcomes using deep learning and FIFA rankings." />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="true" />
        <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet" />
      </Head>

      <div className="page">

        {/* ── HEADER ── */}
        <header className="header">
          <div className="header-inner">
            <div className="logo">
              <span className="logo-icon">⚽</span>
              <span className="logo-text">ScoreNet</span>
            </div>
            <nav className="nav">
              <a href="https://github.com" target="_blank" rel="noreferrer" className="nav-link">GitHub</a>
              <span className="nav-dot">·</span>
              <span className="nav-note">Trained on 11,000+ matches</span>
            </nav>
          </div>
        </header>

        {/* ── HERO ── */}
        <section className="hero">
          <p className="hero-eyebrow">Deep Learning · FIFA Rankings · 62.5% Accuracy</p>
          <h1 className="hero-title">Who wins the<br /><em>match?</em></h1>
          <p className="hero-sub">
            Select two national teams. The model compares their FIFA rankings,
            points, and recent form to predict the outcome.
          </p>
        </section>

        {/* ── PREDICTOR CARD ── */}
        <main className="main">
          <div className="card">

            {/* Team selectors */}
            <div className="selector-row">
              <div className="team-selector">
                <label className="selector-label">Home Team</label>
                <div className="select-wrap">
                  <span className="select-flag">{TEAMS[teamA]?.flag}</span>
                  <select
                    value={teamA}
                    onChange={e => setTeamA(e.target.value)}
                    className="select"
                  >
                    {teamList.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div className="team-rank">FIFA #{TEAMS[teamA]?.rank}</div>
              </div>

              <div className="vs-block">
                <span className="vs">VS</span>
                <label className="neutral-label">
                  <input
                    type="checkbox"
                    checked={neutral}
                    onChange={e => setNeutral(e.target.checked)}
                    className="neutral-check"
                  />
                  <span>Neutral venue</span>
                </label>
              </div>

              <div className="team-selector">
                <label className="selector-label">Away Team</label>
                <div className="select-wrap">
                  <span className="select-flag">{TEAMS[teamB]?.flag}</span>
                  <select
                    value={teamB}
                    onChange={e => setTeamB(e.target.value)}
                    className="select"
                  >
                    {teamList.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div className="team-rank">FIFA #{TEAMS[teamB]?.rank}</div>
              </div>
            </div>

            {/* Predict button */}
            <button
              className={`predict-btn ${animating ? "loading" : ""}`}
              onClick={handlePredict}
              disabled={teamA === teamB || animating}
            >
              {animating ? LOADING_MSGS[loadingMsg] : "Predict Match"}
            </button>

            {animating && (
              <div className="loading-bar-wrap">
                <div className="loading-bar" />
              </div>
            )}

            {animating && slowLoad && (
              <div className="slow-banner">
                🛜 The server is waking up from sleep — this only happens once.
                Subsequent predictions will be instant.
              </div>
            )}

            {/* Results */}
            {result && !animating && (
              <div className="results">

                {/* Winner banner */}
                <div className="winner-banner">
                  <span className="winner-label">Predicted outcome</span>
                  <span className="winner-name">
                    {result.winner === "Draw"
                      ? "⚖️ Draw"
                      : `${TEAMS[result.winner]?.flag} ${result.winner}`}
                  </span>
                </div>

                {/* Probability bars */}
                <div className="prob-section">
                  <ProbBar
                    label={teamA}
                    prob={result.homeWin}
                    color="var(--gold)"
                    highlight={result.homeWin === maxProb}
                  />
                  <ProbBar
                    label="Draw"
                    prob={result.draw}
                    color="var(--muted)"
                    highlight={result.draw === maxProb}
                  />
                  <ProbBar
                    label={teamB}
                    prob={result.awayWin}
                    color="var(--gold2)"
                    highlight={result.awayWin === maxProb}
                  />
                </div>

                {/* Stats comparison */}
                <div className="stats-row">
                  <div className="stats-header">
                    <span>{TEAMS[teamA]?.flag} {teamA}</span>
                    <span className="stats-title">Comparison</span>
                    <span>{TEAMS[teamB]?.flag} {teamB}</span>
                  </div>
                  <StatBadge
                    label="FIFA Rank"
                    a={`#${result.teamAStats.rank}`}
                    b={`#${result.teamBStats.rank}`}
                  />
                  <StatBadge
                    label="FIFA Points"
                    a={result.teamAStats.pts.toFixed(0)}
                    b={result.teamBStats.pts.toFixed(0)}
                  />
                  <StatBadge
                    label="Points Gap"
                    a={result.ptsDiff}
                    b={result.ptsDiff}
                  />
                </div>

              </div>
            )}

          </div>

          {/* Model info strip */}
          <div className="info-strip">
            <div className="info-item">
              <span className="info-num">11,119</span>
              <span className="info-desc">matches trained on</span>
            </div>
            <div className="info-divider" />
            <div className="info-item">
              <span className="info-num">62.5%</span>
              <span className="info-desc">test accuracy</span>
            </div>
            <div className="info-divider" />
            <div className="info-item">
              <span className="info-num">8</span>
              <span className="info-desc">input features</span>
            </div>
            <div className="info-divider" />
            <div className="info-item">
              <span className="info-num">PyTorch</span>
              <span className="info-desc">neural network</span>
            </div>
          </div>

        </main>

        {/* ── FOOTER ── */}
        <footer className="footer">
          <p>Built with PyTorch · Data: FIFA Rankings & International Results (1993–2023)</p>
          <p className="footer-note">Predictions are statistical estimates, not guarantees. Football is wonderfully unpredictable.</p>
        </footer>

      </div>

      <style jsx global>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --bg:      #080808;
          --surface: #111111;
          --card:    #161616;
          --border:  #252525;
          --gold:    #C9A84C;
          --gold2:   #E8C96A;
          --gold-dim: #7a6430;
          --white:   #F0EDE8;
          --muted:   #555555;
          --text-dim: #888888;
          --green:   #4CAF72;
          --red:     #E05252;
        }

        html { scroll-behavior: smooth; }

        body {
          background: var(--bg);
          color: var(--white);
          font-family: 'Inter', sans-serif;
          font-size: 15px;
          line-height: 1.6;
          min-height: 100vh;
          -webkit-font-smoothing: antialiased;
        }

        /* Subtle pitch texture overlay */
        body::before {
          content: '';
          position: fixed;
          inset: 0;
          background-image:
            repeating-linear-gradient(
              90deg,
              transparent,
              transparent 60px,
              rgba(255,255,255,0.008) 60px,
              rgba(255,255,255,0.008) 61px
            );
          pointer-events: none;
          z-index: 0;
        }

        .page {
          position: relative;
          z-index: 1;
          max-width: 800px;
          margin: 0 auto;
          padding: 0 20px;
        }

        /* ── HEADER ── */
        .header {
          padding: 24px 0 20px;
          border-bottom: 1px solid var(--border);
        }
        .header-inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .logo {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .logo-icon { font-size: 22px; }
        .logo-text {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 26px;
          letter-spacing: 2px;
          color: var(--gold);
        }
        .nav { display: flex; align-items: center; gap: 10px; }
        .nav-link {
          color: var(--gold);
          text-decoration: none;
          font-size: 13px;
          font-weight: 500;
          letter-spacing: 0.5px;
          transition: opacity 0.2s;
        }
        .nav-link:hover { opacity: 0.7; }
        .nav-dot { color: var(--border); }
        .nav-note { font-size: 12px; color: var(--text-dim); }

        /* ── HERO ── */
        .hero {
          padding: 64px 0 48px;
          text-align: center;
        }
        .hero-eyebrow {
          font-family: 'JetBrains Mono', monospace;
          font-size: 11px;
          letter-spacing: 3px;
          color: var(--gold);
          text-transform: uppercase;
          margin-bottom: 20px;
          opacity: 0.8;
        }
        .hero-title {
          font-family: 'Bebas Neue', sans-serif;
          font-size: clamp(64px, 12vw, 100px);
          line-height: 0.95;
          letter-spacing: 1px;
          color: var(--white);
          margin-bottom: 24px;
        }
        .hero-title em {
          font-style: normal;
          color: var(--gold);
        }
        .hero-sub {
          font-size: 15px;
          color: var(--text-dim);
          max-width: 460px;
          margin: 0 auto;
          line-height: 1.7;
        }

        /* ── CARD ── */
        .main { padding-bottom: 60px; }
        .card {
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 4px;
          padding: 36px;
          margin-bottom: 24px;
        }

        /* Team selectors */
        .selector-row {
          display: grid;
          grid-template-columns: 1fr auto 1fr;
          gap: 20px;
          align-items: center;
          margin-bottom: 28px;
        }
        .team-selector { display: flex; flex-direction: column; gap: 8px; }
        .selector-label {
          font-size: 10px;
          letter-spacing: 2px;
          text-transform: uppercase;
          color: var(--text-dim);
          font-weight: 500;
        }
        .select-wrap {
          position: relative;
          display: flex;
          align-items: center;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 3px;
          transition: border-color 0.2s;
        }
        .select-wrap:focus-within { border-color: var(--gold-dim); }
        .select-flag {
          position: absolute;
          left: 12px;
          font-size: 20px;
          pointer-events: none;
          z-index: 1;
        }
        .select {
          width: 100%;
          padding: 12px 12px 12px 44px;
          background: transparent;
          border: none;
          color: var(--white);
          font-family: 'Inter', sans-serif;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          appearance: none;
          outline: none;
        }
        .select option { background: #1a1a1a; }
        .team-rank {
          font-family: 'JetBrains Mono', monospace;
          font-size: 11px;
          color: var(--gold);
          letter-spacing: 1px;
        }

        .vs-block {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          padding-top: 20px;
        }
        .vs {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 28px;
          letter-spacing: 3px;
          color: var(--border);
        }
        .neutral-label {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 11px;
          color: var(--text-dim);
          cursor: pointer;
          white-space: nowrap;
        }
        .neutral-check { accent-color: var(--gold); cursor: pointer; }

        /* Predict button */
        .predict-btn {
          width: 100%;
          padding: 16px;
          background: var(--gold);
          color: #080808;
          border: none;
          border-radius: 3px;
          font-family: 'Bebas Neue', sans-serif;
          font-size: 18px;
          letter-spacing: 3px;
          cursor: pointer;
          transition: opacity 0.2s, transform 0.1s;
        }
        .predict-btn:hover:not(:disabled) { opacity: 0.88; }
        .predict-btn:active:not(:disabled) { transform: scale(0.99); }
        .predict-btn:disabled { opacity: 0.4; cursor: not-allowed; }
        .predict-btn.loading { opacity: 0.6; }

        /* Results */
        .results { margin-top: 32px; }

        .winner-banner {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          padding: 20px;
          background: var(--surface);
          border: 1px solid var(--gold-dim);
          border-radius: 3px;
          margin-bottom: 24px;
        }
        .winner-label {
          font-size: 10px;
          letter-spacing: 2px;
          text-transform: uppercase;
          color: var(--text-dim);
        }
        .winner-name {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 32px;
          letter-spacing: 2px;
          color: var(--gold);
        }

        /* Probability bars */
        .prob-section {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-bottom: 28px;
        }
        .prob-row {
          display: grid;
          grid-template-columns: 140px 1fr 52px;
          align-items: center;
          gap: 12px;
          padding: 10px 12px;
          border-radius: 3px;
          border: 1px solid transparent;
          transition: border-color 0.2s;
        }
        .prob-row.highlighted { border-color: var(--gold-dim); background: rgba(201,168,76,0.05); }
        .prob-label {
          font-size: 13px;
          font-weight: 500;
          color: var(--white);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .bar-track {
          height: 6px;
          background: var(--border);
          border-radius: 3px;
          overflow: hidden;
        }
        .bar-fill {
          height: 100%;
          border-radius: 3px;
          transition: width 0.8s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .prob-value {
          font-family: 'JetBrains Mono', monospace;
          font-size: 13px;
          color: var(--gold);
          text-align: right;
        }

        /* Stats comparison */
        .stats-row {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 3px;
          overflow: hidden;
        }
        .stats-header {
          display: grid;
          grid-template-columns: 1fr auto 1fr;
          padding: 12px 16px;
          font-size: 12px;
          font-weight: 600;
          color: var(--white);
          background: rgba(255,255,255,0.03);
          border-bottom: 1px solid var(--border);
        }
        .stats-header span:last-child { text-align: right; }
        .stats-title {
          font-size: 10px;
          letter-spacing: 2px;
          text-transform: uppercase;
          color: var(--text-dim);
          text-align: center;
        }
        .stat-badge {
          display: grid;
          grid-template-columns: 1fr auto 1fr;
          align-items: center;
          padding: 10px 16px;
          border-bottom: 1px solid var(--border);
          font-family: 'JetBrains Mono', monospace;
          font-size: 13px;
        }
        .stat-badge:last-child { border-bottom: none; }
        .stat-val { font-weight: 600; }
        .stat-val:last-child { text-align: right; }
        .stat-better { color: var(--gold); }
        .stat-worse  { color: var(--text-dim); }
        .stat-label {
          font-family: 'Inter', sans-serif;
          font-size: 11px;
          letter-spacing: 1px;
          text-transform: uppercase;
          color: var(--text-dim);
          text-align: center;
        }

        /* Info strip */
        .info-strip {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 3px;
          overflow: hidden;
        }
        .info-item {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 16px 12px;
          gap: 4px;
        }
        .info-num {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 22px;
          letter-spacing: 1px;
          color: var(--gold);
        }
        .info-desc {
          font-size: 10px;
          letter-spacing: 1px;
          text-transform: uppercase;
          color: var(--text-dim);
          text-align: center;
        }
        .info-divider {
          width: 1px;
          height: 40px;
          background: var(--border);
          flex-shrink: 0;
        }

        /* Footer */
        .footer {
          border-top: 1px solid var(--border);
          padding: 28px 0 40px;
          text-align: center;
          font-size: 12px;
          color: var(--text-dim);
          line-height: 1.8;
        }
        .footer-note { font-style: italic; margin-top: 4px; opacity: 0.6; }


        /* Slow load banner */
        .slow-banner {
          margin-top: 14px;
          padding: 12px 16px;
          background: rgba(201, 168, 76, 0.08);
          border: 1px solid var(--gold-dim);
          border-radius: 3px;
          font-size: 12px;
          color: var(--text-dim);
          text-align: center;
          line-height: 1.6;
          animation: fadein 0.4s ease;
        }
        @keyframes fadein {
          from { opacity: 0; transform: translateY(-4px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        /* Loading bar */
        .loading-bar-wrap {
          margin-top: 12px;
          height: 3px;
          background: var(--border);
          border-radius: 2px;
          overflow: hidden;
        }
        .loading-bar {
          height: 100%;
          background: var(--gold);
          border-radius: 2px;
          animation: loadslide 1.6s ease-in-out infinite;
        }
        @keyframes loadslide {
          0%   { width: 0%;   margin-left: 0%; }
          50%  { width: 60%;  margin-left: 20%; }
          100% { width: 0%;   margin-left: 100%; }
        }

        /* Button pulse while loading */
        .predict-btn.loading {
          animation: pulse 1.6s ease-in-out infinite;
        }
        @keyframes pulse {
          0%, 100% { opacity: 0.5; }
          50%       { opacity: 0.75; }
        }
        /* Responsive */
        @media (max-width: 560px) {
          .card { padding: 24px 18px; }
          .selector-row { grid-template-columns: 1fr; }
          .vs-block { flex-direction: row; padding-top: 0; }
          .prob-row { grid-template-columns: 110px 1fr 44px; }
          .info-strip { flex-wrap: wrap; }
          .info-divider { display: none; }
          .info-item { min-width: 50%; }
        }
      `}</style>
    </>
  );
}
