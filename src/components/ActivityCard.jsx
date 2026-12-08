import { memo } from 'react'
import { money, time } from '../utils/helpers'
function ActivityCard({ card, dayId, days, currency, onEdit, onMove, onDelete, onDrop, onDragEnd }) {
  return <article className="activity" draggable onDragStart={event => { event.dataTransfer.setData('text/plain', card.id); event.dataTransfer.effectAllowed = 'move' }} onDragEnd={onDragEnd} onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); event.stopPropagation(); onDrop(event.dataTransfer.getData('text/plain'), dayId, card.id) }}>
    <span className="tag">{card.tag}</span><h3>{card.title}</h3><p className="truncate">{card.notes || 'No notes'}</p>
    <p>{time(card.duration)} · {money(card.cost, currency)}</p>
    <div className="flex flex-wrap gap-1"><button onClick={() => onEdit(card, dayId)}>View / Edit</button><button onClick={() => onDelete(card)} aria-label={`Delete ${card.title}`}>Delete</button></div>
    <select aria-label={`Move ${card.title} to day`} value={dayId} onChange={event => onMove(card.id, event.target.value)}>{days.map(day => <option key={day.id} value={day.id}>{day.title}</option>)}</select>
  </article>
}
export default memo(ActivityCard)
