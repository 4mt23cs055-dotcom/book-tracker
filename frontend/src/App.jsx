import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "./api";
import { SORTS, loadPrefs, savePrefs } from "./constants";
import Header from "./components/Header";
import Toolbar from "./components/Toolbar";
import BookCard from "./components/BookCard";
import BookForm from "./components/BookForm";
import ProgressDialog from "./components/ProgressDialog";
import Toast from "./components/Toast";

const FIELDS = ["title", "author", "genre", "status", "pages", "read", "rating", "link", "notes"];
const pick = (b) => Object.fromEntries(FIELDS.map((k) => [k, b[k]]));

export default function App() {
  const prefs = loadPrefs();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [filters, setFilters] = useState({ shelf: "all", q: "", genre: "", sort: "recent" });
  const [view, setView] = useState(prefs.view || "grid");
  const [goal, setGoal] = useState(prefs.goal || 12);
  const [form, setForm] = useState(null); // book being added/edited
  const [progressBook, setProgressBook] = useState(null);
  const [toast, setToast] = useState(null);

  const notify = (msg, undo) => setToast({ msg, undo });
  const fail = (err) => setToast({ msg: err.message, error: true });
  const closeToast = useCallback(() => setToast(null), []);
  const closeForm = useCallback(() => setForm(null), []);
  const closeProgress = useCallback(() => setProgressBook(null), []);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      setBooks(await api.list());
    } catch (err) {
      setLoadError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => savePrefs({ view, goal }), [view, goal]);

  // Replace one book in state with the server's version
  const put = (book) => setBooks((list) => list.map((b) => (b.id === book.id ? book : b)));

  async function update(book, changes, msg) {
    const before = pick(book);
    try {
      const saved = await api.update(book.id, changes);
      put(saved);
      notify(msg, async () => {
        try { put(await api.update(book.id, before)); } catch (e) { fail(e); }
      });
      return saved;
    } catch (err) {
      fail(err);
    }
  }

  async function saveForm(data) {
    if (form?.id) {
      put(await api.update(form.id, data));
      notify("Book updated");
    } else {
      const created = await api.create(data);
      setBooks((list) => [created, ...list]);
      notify(`Added “${created.title}”`);
    }
    setForm(null);
  }

  async function remove(book) {
    try {
      await api.remove(book.id);
      setBooks((list) => list.filter((b) => b.id !== book.id));
      notify(`Deleted “${book.title}”`, async () => {
        try {
          const restored = await api.create(pick(book));
          setBooks((list) => [restored, ...list]);
        } catch (e) { fail(e); }
      });
    } catch (err) {
      fail(err);
    }
  }

  async function saveProgress(page) {
    const book = progressBook;
    setProgressBook(null);
    if (page >= book.pages) {
      const saved = await update(book, { status: "finished", read: book.pages }, `Finished “${book.title}”! Give it a rating.`);
      if (saved) setForm(saved);
    } else {
      update(book, { read: page }, "Progress saved");
    }
  }

  function onAction(action, b) {
    switch (action) {
      case "start": return update(b, { status: "reading" }, `Started “${b.title}”`);
      case "finish": return update(b, { status: "finished" }, `Finished “${b.title}”!`);
      case "again": return update(b, { status: "reading", read: 0 }, `Reading “${b.title}” again`);
      case "progress": return b.pages ? setProgressBook(b) : setForm(b);
      case "edit": return setForm(b);
      case "delete": return remove(b);
    }
  }

  const visible = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    return books
      .filter((b) =>
        (filters.shelf === "all" || b.status === filters.shelf) &&
        (!filters.genre || b.genre === filters.genre) &&
        (!q || `${b.title} ${b.author} ${b.notes}`.toLowerCase().includes(q)))
      .sort(SORTS[filters.sort][1]);
  }, [books, filters]);

  const openAdd = (preset = {}) =>
    setForm({ status: filters.shelf !== "all" ? filters.shelf : "want", ...preset });

  return (
    <>
      <Header books={books} goal={goal} onGoal={setGoal} onAdd={openAdd} />
      <Toolbar books={books} filters={filters} setFilters={setFilters} view={view} setView={setView} />

      <main className={"wrap" + (view === "list" ? " list" : "")}>
        {loading ? (
          <div className="empty"><h3>Loading your shelf…</h3></div>
        ) : loadError ? (
          <div className="empty">
            <h3>Couldn't load your books</h3>
            <p>{loadError}</p>
            <button className="btn" onClick={load}>Try again</button>
          </div>
        ) : visible.length === 0 ? (
          <div className="empty">
            <h3>{books.length ? "No books match" : "Your shelf is empty"}</h3>
            <p>{books.length ? "Try another search, shelf or genre." : "Add the first book you want to track."}</p>
            <button className="btn" onClick={() => openAdd()}>+ Add book</button>
          </div>
        ) : (
          <div className="grid">
            {visible.map((b) => <BookCard key={b.id} book={b} view={view} onAction={onAction} />)}
          </div>
        )}
      </main>

      {form && <BookForm book={form} onSave={saveForm} onClose={closeForm} />}
      {progressBook && <ProgressDialog book={progressBook} onSave={saveProgress} onClose={closeProgress} />}
      <Toast toast={toast} onDone={closeToast} />
    </>
  );
}
