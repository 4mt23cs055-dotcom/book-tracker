import { useEffect } from "react";

export default function Toast({ toast, onDone }) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onDone, 4500);
    return () => clearTimeout(t);
  }, [toast, onDone]);

  return (
    <div className={"toast" + (toast ? " show" : "") + (toast?.error ? " error" : "")} role="status">
      <span>{toast?.msg}</span>
      {toast?.undo && (
        <button onClick={() => { toast.undo(); onDone(); }}>Undo</button>
      )}
    </div>
  );
}
