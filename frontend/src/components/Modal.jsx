import { useEffect, useRef } from "react";

// Accessible modal built on the native <dialog> element
export default function Modal({ title, onClose, children, footer }) {
  const ref = useRef(null);

  useEffect(() => {
    const d = ref.current;
    if (!d.open) d.showModal();
    const onCancel = (e) => {
      e.preventDefault();
      onClose();
    };
    d.addEventListener("cancel", onCancel);
    return () => d.removeEventListener("cancel", onCancel);
  }, [onClose]);

  return (
    <dialog ref={ref} aria-label={title} onClick={(e) => e.target === ref.current && onClose()}>
      <div className="mh">
        <h2>{title}</h2>
        <button className="x" onClick={onClose} aria-label="Close">×</button>
      </div>
      {children}
      <div className="mf">{footer}</div>
    </dialog>
  );
}
