import DayColumn from './DayColumn'
export default function ItineraryBoard({ days, ...props }) {
  if (!days.length) return <p className="empty">No active days. Add a day to begin.</p>
  return <div className="board">{days.map(day => <DayColumn key={day.id} day={day} days={days} {...props} />)}</div>
}
