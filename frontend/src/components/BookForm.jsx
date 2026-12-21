import { useState } from "react";
import Modal from "./Modal";
import { GENRES } from "../constants";

const EMPTY = { title: "", author: "", genre: "Fiction", status: "want", pages: "", read: "", rating: 0, link: "", notes: "" };

export default function BookForm({ book, onSave, onClose }) {
  const [f, setF] = useState({ ...EMPTY, ...book, pages: book?.pages || "", read: book?.read || "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e?.preventDefault();
    const title = f.title.replace(/\s+/g, " ").trim();
    const author = f.author.replace(/\s+/g, " ").trim();
    const pages = parseInt(f.pages) || 0;
    const read = parseInt(f.read) || 0;
    const link = f.link.trim();
    if (!title || !author) return setError("Title and author are required.");
    if (pages && read > pages) return setError("Pages read can't be more than total pages.");
    if (link && !/^https?:\/\//i.test(link)) return setError("Link should start with http:// or https://");
    setSaving(true);
    try {
      await onSave({ title, author, genre: f.genre, status: f.status, pages, read, rating: f.rating, link, notes: f.notes.trim() });
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <Modal
      title={book?.id ? "Edit book" : "Add a book"}
      onClose={onClose}
      footer={
        <>
          <button className="btn ghost" type="button" onClick={onClose}>Cancel</button>
          <button className="btn" type="button" onClick={submit} disabled={saving}>{saving ? "Saving…" : "Save book"}</button>
        </>
      }
    >
      <form className="fm" onSubmit={submit} noValidate>
        <label className="full">Title *<input value={f.title} onChange={set("title")} maxLength={120} autoFocus /></label>
        <label className="full">Author *<input value={f.author} onChange={set("author")} maxLength={80} /></label>
        <label>Genre
          <select value={f.genre} onChange={set("genre")}>{GENRES.map((g) => <option key={g}>{g}</option>)}</select>
        </label>
        <label>Shelf
          <select value={f.status} onChange={set("status")}>
            <option value="want">Want to read</option>
            <option value="reading">Reading</option>
            <option value="finished">Finished</option>
          </select>
        </label>
        <label>Total pages<input type="number" min="1" max="10000" inputMode="numeric" value={f.pages} onChange={set("pages")} /></label>
        <label>Pages read<input type="number" min="0" max="10000" inputMode="numeric" value={f.read} onChange={set("read")} /></label>
        <div className="full">
          <span className="lbl">Your rating</span>
          <div className="rate">
            {[1, 2, 3, 4, 5].map((i) => (
              <button key={i} type="button" className={i <= f.rating ? "on" : ""} aria-label={`${i} star${i > 1 ? "s" : ""}`}
                onClick={() => setF({ ...f, rating: f.rating === i ? 0 : i })}>★</button>
            ))}
          </div>
        </div>
        <label className="full">Link (optional)<input type="url" placeholder="https://" value={f.link} onChange={set("link")} /></label>
        <label className="full">Notes<textarea maxLength={600} placeholder="Favourite quotes, thoughts, where you left off…" value={f.notes} onChange={set("notes")} /></label>
        <p className="err" role="alert">{error}</p>
        <button type="submit" hidden />
      </form>
    </Modal>
  );
}
