import { useState } from "react";
import FacultyCombobox from "./FacultyCombobox";
import SubjectCombobox  from "./SubjectCombobox";

const SLOTS = [
  "A1","A2","B1","B2","C1","C2","D1","D2",
  "E1","E2","F1","F2","G1","G2","TA1","TA2",
  "TB1","TB2","TC1","TC2","TD1","TD2","TE1","TE2",
  "TF1","TG1","TAA1","TBB1","TCC1","TDD1","TEE1","TFF1",
];
const EMPTY = {
  studentName: "", subject: "",
  haveSlot: "", haveFaculty: "",
  wantSlot: "", wantFaculty: "",
  contact: "",
};
export function loadRequests() {
  return JSON.parse(localStorage.getItem("vit_requests") || "[]");
}
function saveRequests(list) {
  localStorage.setItem("vit_requests", JSON.stringify(list));
}
function ExchangeForm({ onSubmitted }) {
  const [form, setForm]           = useState(EMPTY);
  const [errors, setErrors]       = useState({});
  const [submitted, setSubmitted] = useState(false);
  const validate = () => {
    const e = {};
    if (!form.studentName.trim()) e.studentName = "Name is required";
    if (!form.subject.trim())     e.subject     = "Subject is required";
    if (!form.haveSlot)           e.haveSlot    = "Select the slot you have";
    if (!form.wantSlot)           e.wantSlot    = "Select the slot you want";
    return e;
  };
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: undefined }));
  };
  const handleCombobox = (name, value) => {
    setForm((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: undefined }));
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    const request = {
      ...form,
      id:        crypto.randomUUID(),
      timestamp: new Date().toISOString(),
    };
    const existing = loadRequests();
    existing.unshift(request);
    saveRequests(existing);
    setForm(EMPTY);
    setErrors({});
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 4000);
    onSubmitted(request);
  };
  return (
    <div className="card form-panel">
      <div className="card-header">
        <h2 className="card-title">Post Your Swap</h2>
        <p className="card-subtitle">
          Tell us what you have and what you want — we'll find your match
        </p>
      </div>
      {submitted && (
        <div className="success-banner">
          ✅ Request posted! Check the right panel for matches →
        </div>
      )}
      <form onSubmit={handleSubmit} className="exchange-form" noValidate>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="studentName">Your Name</label>
            <input
              type="text" id="studentName" name="studentName"
              value={form.studentName} onChange={handleChange}
              placeholder="e.g. Arjun R."
              className={errors.studentName ? "input-error" : ""}
            />
            {errors.studentName && <span className="error-msg">{errors.studentName}</span>}
          </div>
          <div className="form-group">
            <label htmlFor="subject">Subject</label>
            <SubjectCombobox
              id="subject" name="subject"
              value={form.subject} onChange={handleCombobox}
              hasError={!!errors.subject}
              placeholder="Search subject…"
            />
            {errors.subject && <span className="error-msg">{errors.subject}</span>}
          </div>
        </div>
        <div className="section-divider">
          <span className="section-label have-label">📦 What You HAVE</span>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="haveSlot">Slot</label>
            <select id="haveSlot" name="haveSlot"
              value={form.haveSlot} onChange={handleChange}
              className={errors.haveSlot ? "input-error" : ""}
            >
              <option value="">-- Select Slot --</option>
              {SLOTS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            {errors.haveSlot && <span className="error-msg">{errors.haveSlot}</span>}
          </div>
          <div className="form-group">
            <label htmlFor="haveFaculty">
              Faculty <span className="optional-badge">optional</span>
            </label>
            <FacultyCombobox
              id="haveFaculty" name="haveFaculty"
              value={form.haveFaculty} onChange={handleCombobox}
              placeholder="Search faculty name…"
            />
          </div>
        </div>
        <div className="section-divider">
          <span className="section-label want-label">🎯 What You WANT</span>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="wantSlot">Slot</label>
            <select id="wantSlot" name="wantSlot"
              value={form.wantSlot} onChange={handleChange}
              className={errors.wantSlot ? "input-error" : ""}
            >
              <option value="">-- Select Slot --</option>
              {SLOTS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            {errors.wantSlot && <span className="error-msg">{errors.wantSlot}</span>}
          </div>
          <div className="form-group">
            <label htmlFor="wantFaculty">
              Faculty <span className="optional-badge">optional</span>
            </label>
            <FacultyCombobox
              id="wantFaculty" name="wantFaculty"
              value={form.wantFaculty} onChange={handleCombobox}
              placeholder="Search faculty name…"
            />
          </div>
        </div>
        <div className="form-group">
          <label htmlFor="contact">
            Contact <span className="optional-badge">optional</span>
          </label>
          <input type="text" id="contact" name="contact"
            value={form.contact} onChange={handleChange}
            placeholder="WhatsApp number or email"
          />
        </div>
        <button type="submit" className="submit-btn">
          Find My Match →
        </button>
      </form>
    </div>
  );
}
export default ExchangeForm;
