import { useState, useRef, useEffect } from "react";
import { SUBJECT_LIST } from "../data/subjectList";

function SubjectCombobox({
  id,
  name,
  value,
  onChange,
  hasError,
  placeholder = "Search subject…",
}) {
  const [query,       setQuery]       = useState(value || "");
  const [open,        setOpen]        = useState(false);
  const [highlighted, setHighlighted] = useState(0);
  const wrapperRef = useRef(null);
  const listRef    = useRef(null);
  useEffect(() => { setQuery(value || ""); }, [value]);
  const matches =
    query.trim().length === 0
      ? []
      : SUBJECT_LIST.filter((s) =>
          s.toLowerCase().includes(query.toLowerCase())
        ).slice(0, 8);
  useEffect(() => {
    const handler = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target))
        setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);
  useEffect(() => {
    if (listRef.current) {
      const item = listRef.current.children[highlighted];
      if (item) item.scrollIntoView({ block: "nearest" });
    }
  }, [highlighted]);
  const handleInput = (e) => {
    const val = e.target.value;
    setQuery(val);
    onChange(name, val);
    setOpen(true);
    setHighlighted(0);
  };
  const handleSelect = (subject) => {
    setQuery(subject);
    onChange(name, subject);
    setOpen(false);
  };
  const handleKeyDown = (e) => {
    if (!open || matches.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlighted((h) => Math.min(h + 1, matches.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlighted((h) => Math.max(h - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (matches[highlighted]) handleSelect(matches[highlighted]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };
  const isCustom = query.trim().length > 0 &&
    !SUBJECT_LIST.some((s) => s.toLowerCase() === query.toLowerCase());
  return (
    <div className="combobox-wrapper" ref={wrapperRef}>
      <div className={`combobox-input-wrap ${hasError ? "input-error" : ""}`}>
        <input
          type="text"
          id={id}
          autoComplete="off"
          value={query}
          onChange={handleInput}
          onFocus={() => { if (matches.length > 0) setOpen(true); }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={`combobox-input ${hasError ? "input-error" : ""}`}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-autocomplete="list"
        />
        {query && (
          <button
            type="button"
            className="combobox-clear"
            onClick={() => { setQuery(""); onChange(name, ""); setOpen(false); }}
            tabIndex={-1}
            aria-label="Clear"
          >✕</button>
        )}
        <span className={`combobox-chevron ${open ? "chevron-up" : ""}`}>▾</span>
      </div>
      {open && (matches.length > 0 || (isCustom && query.trim().length >= 2)) && (
        <ul className="combobox-list" role="listbox" ref={listRef}>
          {matches.map((subject, idx) => (
            <li
              key={subject}
              role="option"
              aria-selected={idx === highlighted}
              className={`combobox-item ${idx === highlighted ? "combobox-item-active" : ""}`}
              onMouseDown={() => handleSelect(subject)}
              onMouseEnter={() => setHighlighted(idx)}
            >
              <HighlightMatch text={subject} query={query} />
            </li>
          ))}
          {isCustom && query.trim().length >= 2 && (
            <li
              className="combobox-item combobox-add-custom"
              onMouseDown={() => handleSelect(query.trim())}
            >
              ➕ Use "<strong>{query.trim()}</strong>"
            </li>
          )}
        </ul>
      )}
      {open && matches.length === 0 && query.trim().length >= 2 && !isCustom && (
        <ul className="combobox-list" ref={listRef}>
          <li
            className="combobox-item combobox-add-custom"
            onMouseDown={() => handleSelect(query.trim())}
          >
            ➕ Use "<strong>{query.trim()}</strong>" (not in list)
          </li>
        </ul>
      )}
    </div>
  );
}
function HighlightMatch({ text, query }) {
  if (!query) return <span>{text}</span>;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return <span>{text}</span>;
  return (
    <span>
      {text.slice(0, idx)}
      <strong className="match-highlight">{text.slice(idx, idx + query.length)}</strong>
      {text.slice(idx + query.length)}
    </span>
  );
}
export default SubjectCombobox;
