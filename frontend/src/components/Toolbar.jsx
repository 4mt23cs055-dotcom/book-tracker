import { useEffect, useRef } from "react";
import { GENRES, SHELVES, SORTS } from "../constants";

export default function Toolbar({ books, filters, setFilters, view, setView }) {
  const searchRef = useRef(null);
  const set = (k) => (v) => setFilters((f) => ({ ...f, [k]: v }));
  const count = (k) => (k === "all" ? books.length : books.filter((b) => b.status === k).length);

  // Press "/" to jump to search
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && !document.querySelector("dialog[open]")) {
        e.preventDefault();
        searchRef.current.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="bar">
      <div className="wrap barin">
        <div className="tabs" role="group" aria-label="Shelves">
          {SHELVES.map(([k, l]) => (
            <button key={k} aria-pressed={filters.shelf === k} onClick={() => set("shelf")(k)}>
              {l}<i>{count(k)}</i>
            </button>
          ))}
        </div>
        <label className="search">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <input ref={searchRef} type="search" placeholder="Search title, author or notes  ( / )" aria-label="Search"
            value={filters.q} onChange={(e) => set("q")(e.target.value)} />
        </label>
        <select className="f" aria-label="Filter by genre" value={filters.genre} onChange={(e) => set("genre")(e.target.value)}>
          <option value="">All genres</option>
          {GENRES.map((g) => <option key={g}>{g}</option>)}
        </select>
        <select className="f" aria-label="Sort" value={filters.sort} onChange={(e) => set("sort")(e.target.value)}>
          {Object.entries(SORTS).map(([k, [label]]) => <option key={k} value={k}>{label}</option>)}
        </select>
        <div className="views" role="group" aria-label="View">
          <button aria-pressed={view === "grid"} onClick={() => setView("grid")} aria-label="Grid view" title="Grid view">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="8" height="8" rx="2" /><rect x="13" y="3" width="8" height="8" rx="2" /><rect x="3" y="13" width="8" height="8" rx="2" /><rect x="13" y="13" width="8" height="8" rx="2" /></svg>
          </button>
          <button aria-pressed={view === "list"} onClick={() => setView("list")} aria-label="List view" title="List view">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="4" width="18" height="4" rx="2" /><rect x="3" y="10" width="18" height="4" rx="2" /><rect x="3" y="16" width="18" height="4" rx="2" /></svg>
          </button>
        </div>
      </div>
    </div>
  );
}
