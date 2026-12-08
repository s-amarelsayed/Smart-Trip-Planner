import { useState } from 'react'
import { Modal } from './ConfirmDialog'
export default function ConflictModal({ conflict, resolve }) {
  const [closed, setClosed] = useState(false)
  const local = conflict.item.trip
  const server = conflict.server
  const differences = []
  const add = (label, a, b) => { if (a !== b) differences.push({ label, a, b }) }
  add('Trip title', local.title, server.title)
  add('Budget', local.budget, server.budget)
  for (const day of local.days) {
    const otherDay = server.days.find(item => item.id === day.id)
    add('Day title', day.title, otherDay?.title || 'Missing')
    for (const card of day.activities) {
      const target = server.days.find(item => item.activities.some(activity => activity.id === card.id))
      const other = target?.activities.find(item => item.id === card.id)
      if (!other) { add('Activity', card.title, 'Missing'); continue }
      for (const key of ['title', 'notes', 'cost', 'duration', 'tag', 'version']) add(`${card.title}: ${key}`, card[key], other[key])
      add(`${card.title}: day`, day.title, target.title)
    }
  }
  if (closed) return <button onClick={() => setClosed(false)}>Resolve pending conflict</button>
  return <Modal title="Sync conflict" onClose={() => setClosed(true)}><p>Choose which version to keep.</p>
    <div className="overflow-auto"><table><thead><tr><th scope="col">Field</th><th scope="col">My version</th><th scope="col">Server version</th></tr></thead><tbody>{differences.map((item, index) => <tr key={index}><th scope="row">{item.label}</th><td>{String(item.a)}</td><td>{String(item.b)}</td></tr>)}</tbody></table></div>
    <div className="flex flex-wrap gap-2"><button className="primary" onClick={() => resolve(true)}>Keep My Version</button><button onClick={() => resolve(false)}>Use Server Version</button></div>
  </Modal>
}
