import { Component } from 'react'
export default class ErrorBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    if (this.state.failed) return <section className="panel"><h1>Something went wrong</h1><button onClick={() => this.setState({ failed: false })}>Try again</button><button onClick={() => window.location.reload()}>Reload planner</button></section>
    return this.props.children
  }
}
