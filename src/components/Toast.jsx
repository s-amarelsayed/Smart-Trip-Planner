export default function Toast({ message, onClose }) {
  return <div className="toast" role="status" aria-live="polite">{message && <><span>{message}</span><button onClick={onClose} aria-label="Dismiss notification">Dismiss</button></>}</div>
}
