import { http, HttpResponse, delay } from 'msw'
export const handlers = [http.put('/api/trip', async ({ request }) => {
  const { trip, mode, force } = await request.json()
  await delay(600)
  if (!force && mode === '500') return HttpResponse.json({ message: 'Save failed' }, { status: 500 })
  if (!force && mode === '409') {
    const server = structuredClone(trip)
    const card = server.days.flatMap(day => day.activities)[0]
    if (card) { card.title += ' (server)'; card.cost += 100; card.version += 1; card.lastModifiedAt = new Date().toISOString() }
    else server.title += ' (server)'
    return HttpResponse.json({ trip: server }, { status: 409 })
  }
  const previous = JSON.parse(localStorage.getItem('smart-trip-server') || 'null')
  if (previous && !force) {
    for (const day of trip.days) {
      const oldDay = previous.days.find(item => item.id === day.id)
      if (oldDay && oldDay.lastModifiedAt > day.lastModifiedAt) {
        day.title = oldDay.title
        day.archived = oldDay.archived
        day.version = oldDay.version
        day.lastModifiedAt = oldDay.lastModifiedAt
      }
      day.activities = day.activities.map(card => {
        const old = previous.days.flatMap(item => item.activities).find(item => item.id === card.id)
        return old && old.lastModifiedAt > card.lastModifiedAt ? old : card
      })
    }
  }
  localStorage.setItem('smart-trip-server', JSON.stringify(trip))
  return HttpResponse.json({ trip })
})]
