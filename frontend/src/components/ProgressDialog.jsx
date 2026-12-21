import { useState } from "react";
import Modal from "./Modal";

export default function ProgressDialog({ book, onSave, onClose }) {
  const [page, setPage] = useState(book.read || 0);
  return (
    <Modal
      title="Update progress"
      onClose={onClose}
      footer={
        <>
          <button className="btn ghost" type="button" onClick={onClose}>Cancel</button>
          <button className="btn" type="button" onClick={() => onSave(page)}>Save progress</button>
        </>
      }
    >
      <form className="fm" onSubmit={(e) => { e.preventDefault(); onSave(page); }}>
        <p className="full book-name">{book.title}</p>
        <label className="full">Page you're on
          <input type="range" min="0" max={book.pages} value={page} onChange={(e) => setPage(+e.target.value)} />
        </label>
        <div className="full pl">
          <span>Page {page} of {book.pages}</span>
          <span>{Math.round((page / book.pages) * 100)}%</span>
        </div>
      </form>
    </Modal>
  );
}
