import { createRoot } from 'react-dom/client'
import App from './App'
import TripProvider from './context/TripProvider'
import ErrorBoundary from './components/ErrorBoundary'
import './index.css'
async function start() {
  const { worker } = await import('./mocks/browser')
  try { await worker.start({ onUnhandledRequest: 'bypass' }) } catch (error) { console.error(error) }
  if (import.meta.env.DEV) {
    window.runAccessibilityAudit = async () => {
      const { default: axe } = await import('axe-core')
      const result = await axe.run()
      const url = URL.createObjectURL(new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' }))
      const link = document.createElement('a')
      link.href = url
      link.download = 'axe-report.json'
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      return result.violations
    }
  }
  createRoot(document.getElementById('root')).render(<ErrorBoundary><TripProvider><App /></TripProvider></ErrorBoundary>)
}
start()
