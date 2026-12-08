import { useState } from 'react'
import { Modal } from './ConfirmDialog'
import { tags } from '../utils/helpers'
import { validateActivity } from '../utils/validators'
export default function ActivityDetailModal({ card, onClose, onSave }) {
  const [values, setValues] = useState(card || { title: '', notes: '', duration: 60, cost: 0, tag: 'Sightseeing' })
  const [error, setError] = useState('')
  const update = event => setValues({ ...values, [event.target.name]: event.target.value })
  function submit(event) {
    event.preventDefault()
    const message = validateActivity(values)
    if (message) { setError(message); return }
    onSave({ title: values.title.trim(), notes: values.notes, duration: Number(values.duration), cost: Number(values.cost), tag: values.tag })
  }
  return <Modal title={card ? 'Activity details' : 'Add activity'} onClose={onClose}>
    <form onSubmit={submit} className="form-stack">
      <label>Title<input name="title" value={values.title} onChange={update} required /></label>
      <label>Notes<textarea name="notes" value={values.notes} onChange={update} /></label>
      <label>Duration (minutes)<input name="duration" type="number" min="1" step="1" value={values.duration} onChange={update} required /></label>
      <label>Estimated cost (L.E.)<input name="cost" type="number" min="0" step="0.01" value={values.cost} onChange={update} required /></label>
      <label>Category<select name="tag" value={values.tag} onChange={update}>{tags.map(tag => <option key={tag}>{tag}</option>)}</select></label>
      {error && <p role="alert">{error}</p>}
      <button className="primary" type="submit">Save activity</button>
    </form>
  </Modal>
}
