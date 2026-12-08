import { useState } from 'react'
import { money, tags } from '../utils/helpers'
export default function Toolbar({ q, setQ, tag, setTag, currency, setCurrency, trip, rollup, onBudget, onAddDay, onSeed, onUndo, onRedo, canUndo, canRedo, mode, setMode }) {
  const [day, setDay] = useState('')
  return <section className="panel" aria-label="Planner controls"><div className="controls">
    <label>Search<input value={q} onChange={event => setQ(event.target.value)} placeholder="Search activities" /></label>
    <label>Category<select value={tag} onChange={event => setTag(event.target.value)}><option value="">All categories</option>{tags.map(value => <option key={value}>{value}</option>)}</select></label>
    <label>Currency<select value={currency} onChange={event => setCurrency(event.target.value)}>{['L.E.', 'USD', 'EUR'].map(value => <option key={value}>{value}</option>)}</select></label>
    <label>Budget (L.E.)<input type="number" min="0" value={trip.budget} onChange={event => { if (event.target.value !== '' && Number(event.target.value) >= 0) onBudget(Number(event.target.value)) }} /></label>
    <label>Mock network<select value={mode} onChange={event => setMode(event.target.value)}><option value="ok">Success</option><option value="500">HTTP 500</option><option value="409">HTTP 409</option></select></label>
  </div><p>{money(rollup.cost, currency)} / {money(trip.budget, currency)} · {rollup.count} activities</p><div className="flex flex-wrap gap-2 items-end">
    <form className="flex gap-2 items-end" onSubmit={event => { event.preventDefault(); if (day.trim()) { onAddDay(day.trim()); setDay('') } }}><label>New day<input value={day} onChange={event => setDay(event.target.value)} required /></label><button className="primary">Add day</button></form>
    <button disabled={!canUndo} onClick={onUndo}>Undo</button><button disabled={!canRedo} onClick={onRedo}>Redo</button><button onClick={onSeed}>Seed 520 activities</button></div></section>
}
