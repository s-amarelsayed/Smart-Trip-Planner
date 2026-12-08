export async function saveTrip(trip, mode, force = false) {
  const response = await fetch('/api/trip', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ trip, mode, force }) })
  return { status: response.status, data: await response.json() }
}
