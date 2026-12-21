import { useState } from "react";
import { ONLINE_SOURCES, pct } from "../constants";

const CIRC = 2 * Math.PI * 56;

export default function Header({ books, goal, onGoal, onAdd }) {
  const year = new Date().getFullYear();
  const finished = books.filter((b) => b.status === "finished");
  const doneThisYear = finished.filter((b) => b.finishedAt && new Date(b.finishedAt).getFullYear() === year).length;
  const pages = books.reduce((s, b) => s + (b.read || 0), 0);
  const rated = finished.filter((b) => b.rating);
  const avg = rated.length ? (rated.reduce((s, b) => s + b.rating, 0) / rated.length).toFixed(1) : "–";
  const reading = books.filter((b) => b.status === "reading");
  const closest = [...reading].sort((a, b) => pct(b) - pct(a))[0];
  const left = goal - doneThisYear;

  const stats = [
    [books.length, "Books on shelf"],
    [reading.length, "Reading now"],
    [pages.toLocaleString(), "Pages read"],
    [avg, "Avg rating"],
  ];

  return (
    <header>
      <div className="wrap">
        <div className="top">
          <div className="logo">
            <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
              <rect x="3" y="5" width="7" height="21" rx="1.5" fill="#ff6b4a" />
              <rect x="11.5" y="3" width="6" height="23" rx="1.5" fill="#eaf4f3" />
              <rect x="19" y="7" width="7" height="19" rx="1.5" transform="rotate(-10 22 16)" fill="#7fc8c2" />
            </svg>
            Book Tracker
          </div>
          <button className="btn" onClick={() => onAdd()}>+ Add book</button>
        </div>

        <div className="hero">
          <div>
            <h1>Your reading, all in one shelf.</h1>
            <p>Log what you're reading, track page progress, rate what you finish and keep your notes in one place.</p>
            <div className="stats">
              {stats.map(([v, l]) => (
                <div className="stat" key={l}><b>{v}</b><span>{l}</span></div>
              ))}
            </div>
          </div>

          <div className="goal">
            <div className="ring">
              <svg width="130" height="130">
                <circle cx="65" cy="65" r="56" fill="none" stroke="#ffffff22" strokeWidth="12" />
                <circle cx="65" cy="65" r="56" fill="none" stroke="#ff6b4a" strokeWidth="12" strokeLinecap="round"
                  strokeDasharray={CIRC} strokeDashoffset={CIRC * (1 - Math.min(1, doneThisYear / goal))} style={{ transition: "stroke-dashoffset .6s" }} />
              </svg>
              <div><b>{doneThisYear}</b><small>of {goal}</small></div>
            </div>
            <div>
              <h3>{year} reading goal</h3>
              <p>{left <= 0 ? "Goal reached. Time to raise the bar?" : `${left} more book${left === 1 ? "" : "s"} to hit your goal.`}</p>
              <label className="goal-in">
                Books this year{" "}
                <input type="number" min="1" max="365" value={goal}
                  onChange={(e) => onGoal(Math.max(1, Math.min(365, +e.target.value || 1)))} />
              </label>
              <div className="current">
                {closest ? <>Closest to done: <strong>{closest.title}</strong> · {pct(closest)}%</> : "Nothing in progress. Pick one from Want to read."}
              </div>
            </div>
          </div>
        </div>

        <Finder onAdd={onAdd} />
      </div>
    </header>
  );
}

function Finder({ onAdd }) {
  const [q, setQ] = useState("");
  const query = q.trim();
  return (
    <section className="finder" aria-labelledby="findT">
      <h2 id="findT">Find a book to read online</h2>
      <form className="frow" onSubmit={(e) => e.preventDefault()}>
        <label>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#5c6b6c" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type a book name, e.g. Pride and Prejudice" aria-label="Book name" autoComplete="off" />
        </label>
        <button className="btn" type="button" onClick={() => onAdd({ title: query })}>+ Add to my shelf</button>
      </form>
      <div className="srcs" aria-disabled={!query}>
        {ONLINE_SOURCES.map((s) => (
          <a key={s.name} className={"src" + (s.main ? " go" : "")} href={query ? s.url(query) : undefined}
            target="_blank" rel="noopener noreferrer" tabIndex={query ? 0 : -1}>
            {s.name} <small>{s.sub}</small> ↗
          </a>
        ))}
      </div>
      <p className="fhint">Links open in a new tab. Google Books shows previews; Open Library and Project Gutenberg have free full books, mostly older classics.</p>
    </section>
  );
}
