import { memo, useCallback, useMemo, useState } from 'react'
import ActivityCard from './ActivityCard'
import InlineEditor from './InlineEditor'
import { matches, money, time, totals } from '../utils/helpers'
const height = 230
function DayColumn({ day, days, currency, q, tag, onEdit, onMove, onDelete, onAdd, onRename, onArchive }) {
  const [scroll, setScroll] = useState(0)
  const [over, setOver] = useState(false)
  const rollup = useMemo(() => totals(day.activities), [day.activities])
  const cards = useMemo(() => day.activities.filter(card => matches(card, q, tag)), [day.activities, q, tag])
  const virtual = cards.length > 30
  const start = virtual ? Math.max(0, Math.min(Math.floor(scroll / height) - 2, cards.length - 1)) : 0
  const visible = virtual ? cards.slice(start, start + 8) : cards
  const drop = useCallback((id, target, before) => { setOver(false); if (id) onMove(id, target, before) }, [onMove])
  const dragEnd = useCallback(() => setOver(false), [])
  return <section className={`day ${over ? 'drop-active' : ''}`} aria-label={day.title} onDragOver={event => { event.preventDefault(); setOver(true) }} onDragLeave={event => { if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) setOver(false) }} onDrop={event => { event.preventDefault(); drop(event.dataTransfer.getData('text/plain'), day.id) }}>
    <InlineEditor value={day.title} onSave={title => onRename(day.id, title)} />
    <p>{rollup.count} activities · {time(rollup.duration)}</p><p>{money(rollup.cost, currency)}</p>
    {rollup.duration > 720 && <p className="warning" role="status">Overpacked Day (over 12 hours)</p>}
    <div className="flex gap-2"><button className="primary" onClick={() => onAdd(day.id)}>+ Activity</button><button onClick={() => onArchive(day)}>Archive</button></div>
    {!cards.length && <p className="empty">{day.activities.length ? 'No matching activities.' : 'Add an activity or drop one here.'}</p>}
    <div className="card-list" style={virtual ? { height: 690, overflowY: 'auto' } : undefined} onScroll={event => setScroll(event.currentTarget.scrollTop)}>
      {virtual && <div aria-hidden="true" style={{ height: start * height }} />}
      {visible.map(card => <div key={card.id} style={virtual ? { height } : undefined}><ActivityCard card={card} dayId={day.id} days={days} currency={currency} onEdit={onEdit} onMove={onMove} onDelete={onDelete} onDrop={drop} onDragEnd={dragEnd} /></div>)}
      {virtual && <div aria-hidden="true" style={{ height: Math.max(0, cards.length - start - visible.length) * height }} />}
    </div>
  </section>
}
export default memo(DayColumn)
