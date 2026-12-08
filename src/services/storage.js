const key = 'smart-trip-state'
export function loadState() {
  try { return JSON.parse(localStorage.getItem(key)) } catch { return null }
}
export function saveState(state) { localStorage.setItem(key, JSON.stringify(state)) }
