import { useState, useEffect, useCallback } from "react";
import { loadRequests } from "./ExchangeForm";
function findMutualMatches(target, allRequests, excludeId) {
  return allRequests
    .filter((r) => r.id !== excludeId)
    .reduce((acc, candidate) => {
      const sameSubject =
        target.subject.trim().toLowerCase() ===
        candidate.subject.trim().toLowerCase();
      const slotsMatch =
        target.haveSlot === candidate.wantSlot &&
        target.wantSlot === candidate.haveSlot;
      if (!sameSubject || !slotsMatch) return acc;

      const tHas = target.haveFaculty?.trim() && target.wantFaculty?.trim();
      const cHas = candidate.haveFaculty?.trim() && candidate.wantFaculty?.trim();
      const facultyMatch = !!(tHas && cHas &&
        target.haveFaculty.trim().toLowerCase() === candidate.wantFaculty.trim().toLowerCase() &&
        target.wantFaculty.trim().toLowerCase() === candidate.haveFaculty.trim().toLowerCase());

      acc.push({ ...candidate, facultyMatch });
      return acc;
    }, [])
    .sort((a, b) => (b.facultyMatch ? 1 : 0) - (a.facultyMatch ? 1 : 0));
}
function MatchingTab({ myRequest, onWithdraw }) {
  const [matches,   setMatches]   = useState([]);
  const [connected, setConnected] = useState({});

  const refreshMatches = useCallback(() => {
    if (!myRequest) return;
    const all   = loadRequests();
    const found = findMutualMatches(myRequest, all, myRequest.id);
    setMatches(found);
  }, [myRequest]);
  useEffect(() => { refreshMatches(); }, [refreshMatches]);
  useEffect(() => {
    if (!myRequest) return;
    const t = setInterval(refreshMatches, 10000);
    return () => clearInterval(t);
  }, [myRequest, refreshMatches]);
  const handleWithdraw = () => {
    const updated = loadRequests().filter((r) => r.id !== myRequest.id);
    localStorage.setItem("vit_requests", JSON.stringify(updated));
    setMatches([]);
    if (onWithdraw) onWithdraw();
  };
  if (!myRequest) {
    return (
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">🎯 Matching Requests</h2>
          <p className="card-subtitle">Your live matches will appear here after you post a request</p>
        </div>
        <div className="mp-empty" style={{ padding: "2.5rem 1rem" }}>
          <div className="mp-empty-icon">📭</div>
          <p>You haven't posted a request yet.</p>
          <p className="mp-empty-sub">
            Go to the <strong>Post Request</strong> tab to submit your swap details.
            Once posted, your matches will show up here automatically.
          </p>
        </div>
        <div className="mp-how" style={{ padding: "0 0 1rem" }}>
          <div className="mp-how-step">
            <span className="mp-step-num">1</span>
            <span>Post your swap in the <strong>Post Request</strong> tab</span>
          </div>
          <div className="mp-how-step">
            <span className="mp-step-num">2</span>
            <span>Come back here — matches load automatically</span>
          </div>
          <div className="mp-how-step">
            <span className="mp-step-num">3</span>
            <span>Hit <strong>Connect</strong> to reveal contact info</span>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="card">
      {/* Header */}
      <div className="card-header" style={{ marginBottom: "0.75rem" }}>
        <div className="match-panel-header" style={{ padding: 0, background: "none", border: "none" }}>
          <div>
            <h2 className="card-title" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              🎯 Matching Requests
              <span className={`mp-count ${matches.length > 0 ? "mp-count-active" : ""}`}>
                {matches.length}
              </span>
            </h2>
            <p className="card-subtitle">
              For <strong>{myRequest.subject}</strong> ·{" "}
              <span className="slot-pill have-pill" style={{ fontSize: "0.82rem", padding: "0.2rem 0.7rem" }}>
                {myRequest.haveSlot}
              </span>
              {" "}⇄{" "}
              <span className="slot-pill want-pill" style={{ fontSize: "0.82rem", padding: "0.2rem 0.7rem" }}>
                {myRequest.wantSlot}
              </span>
            </p>
          </div>
          <div className="mp-actions">
            <button className="mp-refresh-btn" onClick={refreshMatches}>↻ Refresh</button>
            <button className="mp-withdraw-btn" onClick={handleWithdraw}>✕ Withdraw</button>
          </div>
        </div>
      </div>
      <div className="my-request-pill" style={{ marginBottom: "1.25rem" }}>
        <span className="mrp-label">My request</span>
        <span className="mrp-name">{myRequest.studentName}</span>
        <span className="mrp-sep">·</span>
        <span className="mrp-detail">
          Has <strong>{myRequest.haveSlot}</strong>
          {myRequest.haveFaculty && ` (${myRequest.haveFaculty})`}
        </span>
        <span className="mrp-sep">→</span>
        <span className="mrp-detail">
          Wants <strong>{myRequest.wantSlot}</strong>
          {myRequest.wantFaculty && ` (${myRequest.wantFaculty})`}
        </span>
      </div>
      {matches.length === 0 && (
        <div className="mp-empty">
          <div className="mp-empty-icon">🔍</div>
          <p>No matches yet for your request.</p>
          <p className="mp-empty-sub">
            As soon as someone with the right slot posts, they'll appear here.
          </p>
          <p className="mp-poll-note">Auto-refreshing every 10s</p>
        </div>
      )}
      {matches.length > 0 && (
        <div className="mp-cards">
          {matches.map((match) => (
            <MatchCard
              key={match.id}
              match={match}
              isConnected={!!connected[match.id]}
              onConnect={() => setConnected((p) => ({ ...p, [match.id]: true }))}
            />
          ))}
        </div>
      )}
    </div>
  );
}
function MatchCard({ match, isConnected, onConnect }) {
  const [showContact, setShowContact] = useState(false);
  const isPerfect = match.facultyMatch;
  return (
    <div className={`match-card ${isPerfect ? "perfect-match" : "slot-match"}`}>
      <div className={`match-type-badge ${isPerfect ? "badge-perfect" : "badge-slot"}`}>
        {isPerfect ? "🎯 Perfect Match" : "✅ Slot Match"}
      </div>
      <div className="mc-top">
        <div className="mc-student">
          <div className="mc-avatar">{match.studentName.charAt(0).toUpperCase()}</div>
          <div>
            <div className="mc-name">{match.studentName}</div>
            <div className="mc-subject">{match.subject}</div>
          </div>
        </div>
        <span className="mc-time">{timeAgo(match.timestamp)}</span>
      </div>
      <div className="mc-swap">
        <div className="mc-swap-side">
          <div className="mc-swap-lbl">They have</div>
          <div className="slot-pill have-pill">{match.haveSlot}</div>
          {match.haveFaculty && <div className="mc-faculty">{match.haveFaculty}</div>}
        </div>
        <div className="mc-swap-arrow">⇄</div>
        <div className="mc-swap-side">
          <div className="mc-swap-lbl">They want</div>
          <div className="slot-pill want-pill">{match.wantSlot}</div>
          {match.wantFaculty && <div className="mc-faculty">{match.wantFaculty}</div>}
        </div>
      </div>
      {isPerfect ? (
        <div className="mc-faculty-match">
          <span className="fmatch-dot" />Faculty preferences also match!
        </div>
      ) : (
        <div className="mc-faculty-note">
          ℹ️ Slots match · {match.haveFaculty || match.wantFaculty ? "Faculty preferences differ" : "No faculty specified"}
        </div>
      )}
      {showContact && (
        <div className={`mc-contact-reveal ${!match.contact ? "mc-no-contact" : ""}`}>
          {match.contact
            ? <><span className="mc-contact-label">📞 Contact</span><strong>{match.contact}</strong></>
            : "No contact info provided — reach out via your class group!"}
        </div>
      )}
      <div className="mc-btn-row">
        {!isConnected ? (
          <button className="mc-connect-btn" onClick={() => { onConnect(); setShowContact(true); }}>
            🤝 Connect
          </button>
        ) : (
          <button className="mc-matched-btn" onClick={() => setShowContact((v) => !v)}>
            ✓ Matched · {showContact ? "Hide" : "Show"} Contact
          </button>
        )}
      </div>
    </div>
  );
}
function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}
export default MatchingTab;
