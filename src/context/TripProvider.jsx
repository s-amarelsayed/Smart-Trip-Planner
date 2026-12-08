import { createContext, useCallback, useContext, useEffect, useReducer, useRef, useState } from 'react'
import { initialState, tripReducer } from './tripReducer'
import { loadState, saveState } from '../services/storage'
import { saveTrip } from '../services/api'
const TripContext = createContext(null)
export const useTrip = () => useContext(TripContext)
export default function TripProvider({ children }) {
  const [state, dispatch] = useReducer(tripReducer, null, () => initialState(null))
  const [ready, setReady] = useState(false)
  const [mode, setMode] = useState('ok')
  const [toast, setToast] = useState('')
  const [conflict, setConflict] = useState(null)
  const [online, setOnline] = useState(navigator.onLine)
  const busy = useRef(false)
  useEffect(() => { dispatch({ type: 'HYDRATE', saved: loadState() }); setReady(true) }, [])
  useEffect(() => {
    if (ready) { try { saveState(state) } catch { setToast('Local storage is full.') } }
  }, [state, ready])
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(''), 4500)
    return () => clearTimeout(timer)
  }, [toast])
  const change = useCallback(action => dispatch({ ...action, mutationId: crypto.randomUUID(), mode }), [mode])
  const sync = useCallback(async () => {
    if (!ready || busy.current || conflict || !navigator.onLine || !state.queue.length) return
    busy.current = true
    const item = state.queue[0]
    try {
      const result = await saveTrip(item.trip, item.mode)
      if (result.status === 409) setConflict({ item, server: result.data.trip })
      else if (result.status >= 400) { dispatch({ type: 'ROLLBACK', before: item.before }); setToast('Save failed. Pending changes were rolled back.') }
      else dispatch({ type: 'ACK', id: item.id, trip: result.data.trip })
    } catch { setToast('Changes saved locally. Sync will retry.') }
    finally { busy.current = false }
  }, [ready, conflict, state.queue])
  useEffect(() => { sync() }, [sync])
  useEffect(() => {
    const reconnect = () => { setOnline(true); sync() }
    const disconnect = () => setOnline(false)
    window.addEventListener('online', reconnect)
    window.addEventListener('offline', disconnect)
    const timer = setInterval(sync, 30000)
    return () => { window.removeEventListener('online', reconnect); window.removeEventListener('offline', disconnect); clearInterval(timer) }
  }, [sync])
  async function resolve(keep) {
    if (!conflict || busy.current) return
    if (!keep) { dispatch({ type: 'SERVER', trip: conflict.server }); setConflict(null); setToast('Server version applied. Other pending edits cleared.'); return }
    busy.current = true
    try {
      const result = await saveTrip(conflict.item.trip, 'ok', true)
      if (result.status >= 400) throw new Error('Save failed')
      dispatch({ type: 'ACK', id: conflict.item.id, trip: result.data.trip }); setConflict(null); setToast('Your version was saved.')
    } catch { setToast('Could not sync your version. Try again.') }
    finally { busy.current = false }
  }
  return <TripContext.Provider value={{ state, ready, change, mode, setMode, toast, setToast, conflict, resolve, online }}>{children}</TripContext.Provider>
}
