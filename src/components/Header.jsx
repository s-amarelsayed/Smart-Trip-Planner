import { money } from '../utils/helpers'
export default function Header({ trip, rollup, currency, online, pending, theme, setTheme }) {
  return <header className="panel"><div className="flex flex-wrap justify-between items-center gap-3"><div><h1>Smart Trip Planner</h1><p>{trip.title} · Plan your itinerary</p></div><button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>{theme === 'light' ? 'Dark' : 'Light'} mode</button></div>
    <div className="stats"><div><p>Trip spend</p><strong>{money(rollup.cost, currency)}</strong></div><div><p>Trip budget</p><strong>{money(trip.budget, currency)}</strong></div><div><p>Activities</p><strong>{rollup.count}</strong></div></div>
    <p role="status" className={rollup.cost > trip.budget ? 'warning' : ''}>{rollup.cost > trip.budget ? 'Over budget!' : 'Within budget'} · {online ? 'Online' : 'Offline'} · {pending} pending changes</p>
  </header>
}
