import { STATUS, pct, readUrl } from "../constants";

const PALETTE = [
  ["#0f3d3e", "#1f6f6b"], ["#ff6b4a", "#c2412a"], ["#3a5a85", "#223a5e"], ["#7a4b8f", "#4d2c5e"],
  ["#c98a1b", "#8a5a0a"], ["#2f7d5b", "#1b4d37"], ["#b23a48", "#6f1d28"], ["#38495a", "#1d2833"],
];
const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 0);

export function Cover({ book }) {
  const [a, b] = PALETTE[Math.abs(hash(book.title + book.author)) % PALETTE.length];
  return (
    <div className="cover" style={{ background: `linear-gradient(160deg, ${a}, ${b})` }} aria-hidden="true">
      <span>{book.title}</span>
      <small>{book.author}</small>
    </div>
  );
}

export function Stars({ value }) {
  return (
    <span className="stars" aria-label={`${value} of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => <span key={i} className={i <= value ? "" : "off"}>★</span>)}
    </span>
  );
}

export default function BookCard({ book: b, view, onAction }) {
  const p = pct(b);
  const main = b.status === "want" ? ["start", "Start reading"] : b.status === "reading" ? ["progress", "Update pages"] : ["again", "Read again"];
  const note = b.notes && view === "grid" ? (b.notes.length > 70 ? b.notes.slice(0, 70) + "…" : b.notes) : "";

  return (
    <article className="card">
      <Cover book={b} />
      <div className="info">
        <div>
          <h3>{b.title}</h3>
          <div className="au">{b.author}</div>
        </div>
        <div className="chips">
          <span className={`chip s-${b.status}`}>{STATUS[b.status]}</span>
          {b.genre && <span className="chip">{b.genre}</span>}
        </div>
        {b.status === "finished" ? (
          <Stars value={b.rating} />
        ) : b.pages ? (
          <div className="pwrap">
            <div className="prog"><span style={{ width: `${p}%` }} /></div>
            <div className="pl"><span>{b.read} / {b.pages} pages</span><span>{p}%</span></div>
          </div>
        ) : null}
        {note && <div className="au note-q">“{note}”</div>}
        <div className="acts">
          <button className="main" onClick={() => onAction(main[0], b)}>{main[1]}</button>
          {b.status === "reading" && <button onClick={() => onAction("finish", b)}>Finish</button>}
          <a className="chip s-reading link" href={readUrl(b)} target="_blank" rel="noopener noreferrer">Read online ↗</a>
          <button onClick={() => onAction("edit", b)}>Edit</button>
          <button onClick={() => onAction("delete", b)} aria-label={`Delete ${b.title}`}>Delete</button>
        </div>
      </div>
    </article>
  );
}
