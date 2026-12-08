import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { useTrip } from './context/TripProvider'
import { matches, newActivity, newDay, seedTrip, totals } from './utils/helpers'
import Header from './components/Header'
import Toolbar from './components/Toolbar'
import ItineraryBoard from './components/ItineraryBoard'
import ConfirmDialog from './components/ConfirmDialog'
import Toast from './components/Toast'
const ActivityDetailModal = lazy(() => import('./components/ActivityDetailModal'))
const ConflictModal = lazy(() => import('./components/ConflictModal'))
const readFilters = () => { const params = new URLSearchParams(location.search); return { q: params.get('q') || '', tag: params.get('tag') || '' } }
export default function App() {
  const { state, ready, change, mode, setMode, toast, setToast, conflict, resolve, online } = useTrip()
  const { trip } = state
  const [filters, setFilters] = useState(readFilters)
  const [currency, setCurrency] = useState('L.E.')
  const [theme, setTheme] = useState('light')
  const [editor, setEditor] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const days = useMemo(() => trip.days.filter(day => !day.archived), [trip.days])
  const archived = useMemo(() => trip.days.filter(day => day.archived), [trip.days])
  const rollup = useMemo(() => totals(days.flatMap(day => day.activities)), [days])
  const matching = useMemo(() => days.reduce((count, day) => count + day.activities.filter(card => matches(card, filters.q, filters.tag)).length, 0), [days, filters])
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    for (const key of ['q', 'tag']) { if (filters[key]) params.set(key, filters[key]); else params.delete(key) }
    history.replaceState(null, '', `${location.pathname}${params.size ? '?' + params : ''}${location.hash}`)
  }, [filters])
  useEffect(() => { const listener = () => setFilters(readFilters()); window.addEventListener('popstate', listener); return () => window.removeEventListener('popstate', listener) }, [])
  useEffect(() => { document.documentElement.classList.toggle('dark', theme === 'dark'); return () => document.documentElement.classList.remove('dark') }, [theme])
  const onAdd = useCallback(dayId => setEditor({ dayId }), [])
  const onEdit = useCallback((card, dayId) => setEditor({ card, dayId }), [])
  const onDelete = useCallback(card => setConfirm({ message: `Delete ${card.title}?`, action: { type: 'DELETE_CARD', id: card.id } }), [])
  const onArchive = useCallback(day => setConfirm({ message: `Archive ${day.title}?`, action: { type: 'ARCHIVE_DAY', id: day.id } }), [])
  const onRename = useCallback((id, title) => change({ type: 'RENAME_DAY', id, title }), [change])
  const onMove = useCallback((id, dayId, beforeId) => { change({ type: 'MOVE_CARD', id, dayId, beforeId }); setToast('Activity moved.') }, [change, setToast])
  useEffect(() => {
    function keydown(event) {
      if (!(event.ctrlKey || event.metaKey) || editor || confirm || conflict || event.target.closest('input,textarea,select,[contenteditable]')) return
      const key = event.key.toLowerCase()
      if (['z', 'y', 'n'].includes(key)) event.preventDefault()
      if (key === 'z') change({ type: 'UNDO' })
      if (key === 'y') change({ type: 'REDO' })
      if (key === 'n' && days.length) onAdd(days[0].id)
    }
    window.addEventListener('keydown', keydown)
    return () => window.removeEventListener('keydown', keydown)
  }, [change, days, editor, confirm, conflict, onAdd])
  function saveActivity(fields) {
    if (editor.card) change({ type: 'EDIT_CARD', id: editor.card.id, fields })
    else change({ type: 'ADD_CARD', dayId: editor.dayId, card: newActivity(fields) })
    setEditor(null)
  }
  if (!ready) return <main aria-busy="true"><p>Loading your trip...</p><div className="skeleton" /></main>
  return <main><Header trip={trip} rollup={rollup} currency={currency} online={online} pending={state.queue.length} theme={theme} setTheme={setTheme} />
    <Toolbar q={filters.q} setQ={q => setFilters(old => ({ ...old, q }))} tag={filters.tag} setTag={tag => setFilters(old => ({ ...old, tag }))} currency={currency} setCurrency={setCurrency} trip={trip} rollup={rollup} onBudget={budget => change({ type: 'BUDGET', budget })} onAddDay={title => change({ type: 'ADD_DAY', day: newDay(title) })} onSeed={() => change({ type: 'REPLACE', trip: seedTrip(trip) })} onUndo={() => change({ type: 'UNDO' })} onRedo={() => change({ type: 'REDO' })} canUndo={state.past.length > 0} canRedo={state.future.length > 0} mode={mode} setMode={setMode} />
    <p role="status">Showing {matching} of {rollup.count} activities</p>
    <ItineraryBoard days={days} currency={currency} q={filters.q} tag={filters.tag} onEdit={onEdit} onMove={onMove} onDelete={onDelete} onAdd={onAdd} onRename={onRename} onArchive={onArchive} />
    {archived.length > 0 && <section className="panel"><h2>Archived days</h2>{archived.map(day => <div key={day.id} className="flex gap-2 items-center"><span>{day.title}</span><button onClick={() => change({ type: 'ARCHIVE_DAY', id: day.id })}>Restore</button></div>)}</section>}
    <Suspense fallback={<p role="status">Loading dialog...</p>}>{editor && <ActivityDetailModal card={editor.card} onClose={() => setEditor(null)} onSave={saveActivity} />}{conflict && !editor && !confirm && <ConflictModal conflict={conflict} resolve={resolve} />}</Suspense>
    {confirm && <ConfirmDialog message={confirm.message} onClose={() => setConfirm(null)} onConfirm={() => { change(confirm.action); setConfirm(null) }} />}
    <Toast message={toast} onClose={() => setToast('')} />
  </main>
}
