import { useState } from "react";
import FacultyCombobox from "./FacultyCombobox";
import SubjectCombobox from "./SubjectCombobox";
import { loadRequests } from "./ExchangeForm";
const SLOTS = [
  "A1","A2","B1","B2","C1","C2","D1","D2",
  "E1","E2","F1","F2","G1","G2","TA1","TA2",
  "TB1","TB2","TC1","TC2","TD1","TD2","TE1","TE2",
  "TF1","TG1","TAA1","TBB1","TCC1","TDD1","TEE1","TFF1",
];
const EMPTY = { subject: "", haveSlot: "", wantSlot: "", haveFaculty: "", wantFaculty: "" };
function findMutualMatches(target, allRequests) {
  return allRequests
    .reduce((acc, candidate) => {
      const sameSubject =
        target.subject.trim().toLowerCase() ===
        candidate.subject.trim().toLowerCase();
      const slotsMatch =
        target.haveSlot === candidate.wantSlot &&
        target.wantSlot === candidate.haveSlot;
      if (!sameSubject || !slotsMatch) return acc;

      const tHas = target.haveFaculty.trim() && target.wantFaculty.trim();
      const cHas = candidate.haveFaculty?.trim() && candidate.wantFaculty?.trim();
      const facultyMatch = !!(tHas && cHas &&
        target.haveFaculty.trim().toLowerCase() === candidate.wantFaculty.trim().toLowerCase() &&
        target.wantFaculty.trim().toLowerCase() === candidate.haveFaculty.trim().toLowerCase());

      acc.push({ ...candidate, facultyMatch });
      return acc;
    }, [])
    .sort((a, b) => (b.facultyMatch ? 1 : 0) - (a.facultyMatch ? 1 : 0));
}
function FindMatch() {
  const [form,    setForm]    = useState(EMPTY);
  const [errors,  setErrors]  = useState({});
  const [results, setResults] = useState(null);
  const [connected, setConnected] = useState({});
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: undefined }));
  };
  const handleCombobox = (name, value) => {
    setForm((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: undefined }));
  };
  const validate = () => {
    const e = {};
    if (!form.subject.trim()) e.subject  = "Subject is required";
    if (!form.haveSlot)       e.haveSlot = "Select your slot";
    if (!form.wantSlot)       e.wantSlot = "Select wanted slot";
    return e;
  };
  const handleSearch = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    const found = findMutualMatches(form, loadRequests());
    setResults(found);
  };
  const handleReset = () => {
    setForm(EMPTY);
    setErrors({});
    setResults(null);
  };
  return (
    <div className="card">
      <div className="card-header">
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
          <div>
            <h2 className="card-title">🔍 Find a Match</h2>
            <p className="card-subtitle">
              See who matches you instantly —{" "}
              <em>nothing is posted publicly</em>
            </p>
          </div>
          {results !== null && (
            <button className="mp-refresh-btn" onClick={handleReset} style={{ flexShrink: 0 }}>
              ✕ Clear
            </button>
          )}
        </div>
      </div>
      <form onSubmit={handleSearch} className="exchange-form" noValidate>
        <div className="form-group">
          <label htmlFor="fm-subject">Subject *</label>
          <SubjectCombobox
            id="fm-subject" name="subject"
            value={form.subject} onChange={handleCombobox}
            hasError={!!errors.subject}
            placeholder="Search subject…"
          />
          {errors.subject && <span className="error-msg">{errors.subject}</span>}
        </div>
        <div className="section-divider">
          <span className="section-label have-label">📦 I HAVE</span>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="fm-haveSlot">My Slot *</label>
            <select id="fm-haveSlot" name="haveSlot"
              value={form.haveSlot} onChange={handleChange}
              className={errors.haveSlot ? "input-error" : ""}
            >
              <option value="">-- Select --</option>
              {SLOTS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            {errors.haveSlot && <span className="error-msg">{errors.haveSlot}</span>}
          </div>
          <div className="form-group">
            <label htmlFor="fm-haveFaculty">
              My Faculty <span className="optional-badge">optional</span>
            </label>
            <FacultyCombobox
              id="fm-haveFaculty" name="haveFaculty"
              value={form.haveFaculty} onChange={handleCombobox}
              placeholder="Search faculty…"
            />
          </div>
        </div>
        <div className="section-divider">
          <span className="section-label want-label">🎯 I WANT</span>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="fm-wantSlot">Wanted Slot *</label>
            <select id="fm-wantSlot" name="wantSlot"
              value={form.wantSlot} onChange={handleChange}
              className={errors.wantSlot ? "input-error" : ""}
            >
              <option value="">-- Select --</option>
              {SLOTS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            {errors.wantSlot && <span className="error-msg">{errors.wantSlot}</span>}
          </div>
          <div className="form-group">
            <label htmlFor="fm-wantFaculty">
              Wanted Faculty <span className="optional-badge">optional</span>
            </label>
            <FacultyCombobox
              id="fm-wantFaculty" name="wantFaculty"
              value={form.wantFaculty} onChange={handleCombobox}
              placeholder="Search faculty…"
            />
          </div>
        </div>
        <button type="submit" className="submit-btn" style={{ width: "100%", textAlign: "center" }}>
          🔍 Find Matches
        </button>
      </form>
      {results !== null && (
        <div className="fm-results">
          <div className="fm-results-header">
            <span className="fm-results-title">
              Results
              <span className={`mp-count ${results.length > 0 ? "mp-count-active" : ""}`}>
                {results.length}
              </span>
            </span>
            {results.length > 0 && (
              <span className="fm-results-hint">
                Go to <strong>Post Request</strong> tab to connect with them
              </span>
            )}
          </div>
          {results.length === 0 ? (
            <div className="fm-no-results">
              <div className="fm-no-results-icon">🔎</div>
              <p>No matches found yet.</p>
              <p className="fm-no-results-sub">
                Post your swap request in the <strong>Post Request</strong> tab —
                as soon as someone with the right slot posts, you'll see each other.
              </p>
            </div>
          ) : (
            <div className="mp-cards" style={{ marginTop: "0.75rem" }}>
              {results.map((match) => (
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
      )}
      {results === null && (
        <div className="fm-pre-search">
          <div className="mp-how">
            <div className="mp-how-step">
              <span className="mp-step-num">1</span>
              <span>Pick your subject &amp; slots above</span>
            </div>
            <div className="mp-how-step">
              <span className="mp-step-num">2</span>
              <span>Click <strong>Find Matches</strong> — instant &amp; private</span>
            </div>
            <div className="mp-how-step">
              <span className="mp-step-num">3</span>
              <span>Go to <strong>Post Request</strong> to connect publicly</span>
            </div>
          </div>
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
        <div className="mc-faculty-match"><span className="fmatch-dot" />Faculty preferences also match!</div>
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
export default FindMatch;
