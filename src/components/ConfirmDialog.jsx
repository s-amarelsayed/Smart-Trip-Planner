import { useEffect, useRef } from 'react'

export function Modal({ title, onClose, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return <dialog ref={ref} aria-label={title} onCancel={event => { event.preventDefault(); onClose() }} className="modal">
    <div className="flex items-center justify-between gap-4"><h2>{title}</h2><button onClick={onClose} aria-label="Close dialog">Close</button></div>
    {children}
  </dialog>
}
export default function ConfirmDialog({ message, onClose, onConfirm }) {
  return <Modal title="Confirm action" onClose={onClose}><p>{message}</p><div className="flex gap-2"><button onClick={onClose}>Cancel</button><button className="danger" onClick={onConfirm}>Confirm</button></div></Modal>
}
