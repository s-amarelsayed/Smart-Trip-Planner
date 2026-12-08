import { useState } from 'react'
export default function InlineEditor({ value, onSave }) {
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState(value)
  if (!editing) return <button className="day-title" onClick={() => { setText(value); setEditing(true) }} aria-label={`Rename ${value}`}>{value}</button>
  return <form className="flex gap-1" onSubmit={event => { event.preventDefault(); if (text.trim()) { onSave(text.trim()); setEditing(false) } }}><input aria-label="Day name" value={text} onChange={event => setText(event.target.value)} required /><button type="submit">Save</button><button type="button" onClick={() => setEditing(false)}>Cancel</button></form>
}
