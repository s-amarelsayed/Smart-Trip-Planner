export const tags = ['Transit', 'Food', 'Sightseeing', 'Hotel']
export const stamp = () => ({ version: 1, lastModifiedAt: new Date().toISOString() })
export const touch = item => ({ ...item, version: item.version + 1, lastModifiedAt: new Date().toISOString() })
export const newDay = title => ({ id: crypto.randomUUID(), title, archived: false, ...stamp(), activities: [] })
export const newActivity = fields => ({ id: crypto.randomUUID(), ...fields, ...stamp() })
export const totals = cards => cards.reduce((sum, card) => ({ cost: sum.cost + card.cost, duration: sum.duration + card.duration, count: sum.count + 1 }), { cost: 0, duration: 0, count: 0 })
export const money = (value, currency) => `${(value / ({ 'L.E.': 1, USD: 50, EUR: 55 }[currency])).toFixed(2)} ${currency}`
export const time = minutes => `${Math.floor(minutes / 60)}h ${minutes % 60}m`
export const matches = (card, q, tag) => (!tag || card.tag === tag) && `${card.title} ${card.notes}`.toLowerCase().includes(q.toLowerCase())
export function initialTrip() {
  const first = newDay('Day 1: Arrival')
  first.activities = [newActivity({ title: 'Hotel check-in', notes: 'Leave bags at reception', duration: 45, cost: 1200, tag: 'Hotel' }), newActivity({ title: 'Lunch', notes: '', duration: 60, cost: 250, tag: 'Food' })]
  return { title: 'My Trip', budget: 8000, days: [newDay('Unscheduled Ideas'), first, newDay('Day 2')] }
}
export function seedTrip(trip) {
  const places = ['Museum visit', 'Breakfast', 'Train ride', 'Hotel check-in', 'City walk', 'Dinner', 'Airport transfer', 'Market visit']
  const day = newDay('Sample activities')
  day.activities = Array.from({ length: 520 }, (_, i) => newActivity({ title: `${places[i % places.length]} ${i + 1}`, notes: 'Sample itinerary activity', duration: 30 + i % 90, cost: 50 + i % 500, tag: tags[i % tags.length] }))
  return { ...trip, days: [...trip.days, day] }
}
