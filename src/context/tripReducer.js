import { initialTrip, touch } from '../utils/helpers'
export function initialState(saved) {
  return saved || { trip: initialTrip(), past: [], future: [], queue: [], confirmed: null }
}
export function changeTrip(trip, action) {
  const days = trip.days
  switch (action.type) {
    case 'BUDGET': return { ...trip, budget: action.budget }
    case 'ADD_DAY': return { ...trip, days: [...days, action.day] }
    case 'RENAME_DAY': return { ...trip, days: days.map(day => day.id === action.id ? touch({ ...day, title: action.title }) : day) }
    case 'ARCHIVE_DAY': return { ...trip, days: days.map(day => day.id === action.id ? touch({ ...day, archived: !day.archived }) : day) }
    case 'ADD_CARD': return { ...trip, days: days.map(day => day.id === action.dayId ? touch({ ...day, activities: [...day.activities, action.card] }) : day) }
    case 'EDIT_CARD': return { ...trip, days: days.map(day => day.activities.some(card => card.id === action.id) ? touch({ ...day, activities: day.activities.map(card => card.id === action.id ? touch({ ...card, ...action.fields }) : card) }) : day) }
    case 'DELETE_CARD': return { ...trip, days: days.map(day => day.activities.some(card => card.id === action.id) ? touch({ ...day, activities: day.activities.filter(card => card.id !== action.id) }) : day) }
    case 'MOVE_CARD': {
      const source = days.find(day => day.activities.some(card => card.id === action.id))
      const target = days.find(day => day.id === action.dayId)
      if (!source || !target || action.beforeId === action.id) return trip
      const card = touch(source.activities.find(card => card.id === action.id))
      return { ...trip, days: days.map(day => {
        if (day.id !== source.id && day.id !== target.id) return day
        const activities = day.activities.filter(item => item.id !== card.id)
        if (day.id === target.id) {
          const index = activities.findIndex(item => item.id === action.beforeId)
          activities.splice(index < 0 ? activities.length : index, 0, card)
        }
        return touch({ ...day, activities })
      }) }
    }
    case 'REPLACE': return action.trip
    default: return trip
  }
}
export function tripReducer(state, action) {
  if (action.type === 'HYDRATE') return initialState(action.saved)
  if (action.type === 'ACK') {
    const queue = state.queue.filter(item => item.id !== action.id)
    return { ...state, trip: queue.length ? state.trip : action.trip, confirmed: action.trip, queue }
  }
  if (action.type === 'ROLLBACK') return { ...state, trip: state.confirmed || action.before, past: [], future: [], queue: [] }
  if (action.type === 'SERVER') return { ...state, trip: action.trip, confirmed: action.trip, past: [], future: [], queue: [] }
  let trip, past, future
  if (action.type === 'UNDO') {
    if (!state.past.length) return state
    trip = state.past.at(-1); past = state.past.slice(0, -1); future = [state.trip, ...state.future]
  } else if (action.type === 'REDO') {
    if (!state.future.length) return state
    trip = state.future[0]; past = [...state.past, state.trip]; future = state.future.slice(1)
  } else {
    trip = changeTrip(state.trip, action)
    if (trip === state.trip) return state
    past = [...state.past, state.trip].slice(-20); future = []
  }
  if (action.type === 'UNDO' || action.type === 'REDO') {
    trip = { ...trip, days: trip.days.map(day => touch({ ...day, activities: day.activities.map(touch) })) }
  }
  return { ...state, trip, past, future, queue: [...state.queue, { id: action.mutationId, trip, before: state.trip, mode: action.mode }] }
}
