import { useState, useEffect } from "react";
import FacultyCombobox from "./FacultyCombobox";
function loadReviews() {
  return JSON.parse(localStorage.getItem("vit_reviews") || "[]");
}
function saveReviews(list) {
  localStorage.setItem("vit_reviews", JSON.stringify(list));
}
function StarRating({ rating, onRate, readOnly = false }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="star-row">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star} type="button"
          className={`star-btn ${
            star <= (readOnly ? rating : hovered || rating) ? "star-filled" : "star-empty"
          }`}
          onClick={() => !readOnly && onRate && onRate(star)}
          onMouseEnter={() => !readOnly && setHovered(star)}
          onMouseLeave={() => !readOnly && setHovered(0)}
          disabled={readOnly}
          aria-label={`${star} star`}
        >★</button>
      ))}
    </div>
  );
}
const EMPTY_REVIEW = { facultyName: "", rating: 0, comment: "", reviewerName: "" };
function Reviews() {
  const [reviews, setReviews]             = useState([]);
  const [form, setForm]                   = useState(EMPTY_REVIEW);
  const [errors, setErrors]               = useState({});
  const [submitted, setSubmitted]         = useState(false);
  const [searchFaculty, setSearchFaculty] = useState("");
  useEffect(() => { setReviews(loadReviews()); }, []);
  const validate = () => {
    const e = {};
    if (!form.facultyName.trim()) e.facultyName = "Faculty name required";
    if (!form.rating)             e.rating      = "Please give a rating";
    if (!form.comment.trim())     e.comment     = "Write a short comment";
    return e;
  };
  const handleFacultyChange = (name, value) => {
    setForm((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: undefined }));
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    const review = {
      ...form,
      id:        crypto.randomUUID(),
      timestamp: new Date().toISOString(),
    };
    const updated = [review, ...reviews];
    setReviews(updated);
    saveReviews(updated);
    setForm(EMPTY_REVIEW);
    setErrors({});
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3500);
  };
  const handleDelete = (id) => {
    const updated = reviews.filter((r) => r.id !== id);
    setReviews(updated);
    saveReviews(updated);
  };
  const grouped = reviews.reduce((acc, review) => {
    const key = review.facultyName.trim().toLowerCase();
    if (!acc[key]) acc[key] = { displayName: review.facultyName.trim(), items: [] };
    acc[key].items.push(review);
    return acc;
  }, {});
  const facultyList = Object.values(grouped)
    .filter((g) =>
      searchFaculty
        ? g.displayName.toLowerCase().includes(searchFaculty.toLowerCase())
        : true
    )
    .sort((a, b) => b.items.length - a.items.length);
  const avgRating = (items) =>
    (items.reduce((s, r) => s + r.rating, 0) / items.length).toFixed(1);
  return (
    <div className="reviews-page">
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Add Faculty Review</h2>
          <p className="card-subtitle">
            Help your juniors pick the right professor · Saved in your browser
          </p>
        </div>
        {submitted && (
          <div className="success-banner">✅ Review posted! Thank you for helping your peers.</div>
        )}
        <form onSubmit={handleSubmit} className="exchange-form" noValidate>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="reviewerName">Your Name (optional)</label>
              <input
                type="text" id="reviewerName"
                value={form.reviewerName}
                onChange={(e) => setForm({ ...form, reviewerName: e.target.value })}
                placeholder="Anonymous"
              />
            </div>
            <div className="form-group">
              <label htmlFor="reviewFaculty">Faculty Name *</label>
              <FacultyCombobox
                id="reviewFaculty" name="facultyName"
                value={form.facultyName} onChange={handleFacultyChange}
                hasError={!!errors.facultyName}
                placeholder="Search faculty name..."
              />
              {errors.facultyName && <span className="error-msg">{errors.facultyName}</span>}
            </div>
          </div>
          <div className="form-group">
            <label>Rating *</label>
            <StarRating
              rating={form.rating}
              onRate={(r) => {
                setForm({ ...form, rating: r });
                if (errors.rating) setErrors({ ...errors, rating: undefined });
              }}
            />
            {errors.rating && <span className="error-msg">{errors.rating}</span>}
          </div>
          <div className="form-group">
            <label htmlFor="comment">Comment *</label>
            <textarea
              id="comment" rows={3}
              value={form.comment}
              onChange={(e) => {
                setForm({ ...form, comment: e.target.value });
                if (errors.comment) setErrors({ ...errors, comment: undefined });
              }}
              placeholder="Teaching style, attendance, exam difficulty, correction style…"
              className={errors.comment ? "input-error" : ""}
            />
            {errors.comment && <span className="error-msg">{errors.comment}</span>}
          </div>
          <button type="submit" className="submit-btn">Post Review →</button>
        </form>
      </div>
      <div className="reviews-list-section">
        <div className="reviews-list-header">
          <h2 className="section-title">
            Faculty Reviews
            <span className="count-badge">
              {Object.keys(grouped).length} prof{Object.keys(grouped).length !== 1 ? "s" : ""}
            </span>
          </h2>
          <div className="reviews-search-wrap">
            <span className="search-icon">🔍</span>
            <input
              type="text" className="reviews-search-input"
              placeholder="Search faculty…"
              value={searchFaculty}
              onChange={(e) => setSearchFaculty(e.target.value)}
            />
            {searchFaculty && (
              <button className="clear-btn" onClick={() => setSearchFaculty("")}>✕</button>
            )}
          </div>
        </div>
        {reviews.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">📝</div>
            <p>No reviews yet. Be the first to help your peers!</p>
          </div>
        )}
        {reviews.length > 0 && facultyList.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">🔎</div>
            <p>No faculty found matching "<strong>{searchFaculty}</strong>"</p>
          </div>
        )}
        <div className="faculty-list">
          {facultyList.map((group) => (
            <FacultyCard
              key={group.displayName}
              group={group}
              avg={avgRating(group.items)}
              onDelete={handleDelete}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
function FacultyCard({ group, avg, onDelete }) {
  const [expanded, setExpanded] = useState(false);
  const preview   = group.items.slice(0, 2);
  const remaining = group.items.length - 2;
  return (
    <div className="faculty-card">
      <div className="faculty-card-header">
        <div className="fc-left">
          <div className="fc-avatar">{group.displayName.charAt(0)}</div>
          <div>
            <h3 className="faculty-name">{group.displayName}</h3>
            <div className="faculty-meta">
              {group.items.length} review{group.items.length !== 1 ? "s" : ""}
            </div>
          </div>
        </div>
        <div className="avg-rating-block">
          <div className="avg-number">{avg}</div>
          <div className="avg-stars">
            {"★".repeat(Math.round(parseFloat(avg)))}
            {"☆".repeat(5 - Math.round(parseFloat(avg)))}
          </div>
          <div className="avg-label">/ 5.0</div>
        </div>
      </div>
      <div className="review-comments">
        {(expanded ? group.items : preview).map((review) => (
          <div key={review.id} className="review-item">
            <div className="review-top">
              <div className="ri-left">
                <span className="reviewer-name">{review.reviewerName || "Anonymous"}</span>
                <span className="ri-time">{timeAgo(review.timestamp)}</span>
              </div>
              <div className="ri-right">
                <StarRating rating={review.rating} readOnly />
                <button className="review-delete-btn"
                  onClick={() => onDelete(review.id)} title="Remove review">✕</button>
              </div>
            </div>
            <p className="review-comment">{review.comment}</p>
          </div>
        ))}
      </div>
      {remaining > 0 && (
        <button className="fc-expand-btn" onClick={() => setExpanded((v) => !v)}>
          {expanded
            ? "▲ Show less"
            : `▼ Show ${remaining} more review${remaining !== 1 ? "s" : ""}`}
        </button>
      )}
    </div>
  );
}
function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1)  return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}
export default Reviews;
