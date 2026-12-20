import { Component, Suspense, lazy, useEffect, useState } from 'react'
import type { ErrorInfo, ReactNode } from 'react'
import './App.css'

const remoteApplications = [
  { id: 'customers', label: 'Customers', component: lazy(() => import('customers/CustomersApp')) },
] as const

type RemoteId = (typeof remoteApplications)[number]['id']

function readRemoteFromHash(): RemoteId {
  const hash = window.location.hash.slice(1).split('/')[0]
  return remoteApplications.find(remote => remote.id === hash)?.id ?? 'customers'
}

type ErrorBoundaryProps = {
  children: ReactNode
  remoteLabel: string
}

class RemoteErrorBoundary extends Component<ErrorBoundaryProps, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`Failed to load ${this.props.remoteLabel}`, error, info)
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="remote-error" role="alert">
          <strong>{this.props.remoteLabel} is unavailable</strong>
          <p>The microfrontend could not be loaded. Check that its Vite service is running.</p>
          <button type="button" onClick={() => window.location.reload()}>Try again</button>
        </div>
      )
    }

    return this.props.children
  }
}

function App() {
  const [activeRemoteId, setActiveRemoteId] = useState<RemoteId>(readRemoteFromHash)
  const [systemStatus, setSystemStatus] = useState<'checking' | 'operational' | 'degraded' | 'offline'>('checking')
  const [healthDetails, setHealthDetails] = useState('')

  useEffect(() => {
    let disposed = false

    const checkHealth = async () => {
      try {
        const response = await fetch('/system-health', { cache: 'no-store' })
        if (!response.ok) throw new Error('Health endpoint unavailable')
        const health = await response.json() as {
          status: 'operational' | 'degraded' | 'offline'
          healthyCount: number
          totalCount: number
          services: { service: string; healthy: boolean }[]
        }
        if (disposed) return
        setSystemStatus(health.status)
        setHealthDetails(`${health.healthyCount}/${health.totalCount} services healthy: ${health.services
          .filter(service => !service.healthy)
          .map(service => service.service)
          .join(', ') || 'all systems operational'}`)
      } catch {
        if (!disposed) {
          setSystemStatus('offline')
          setHealthDetails('The system health endpoint could not be reached')
        }
      }
    }

    void checkHealth()
    const interval = window.setInterval(() => void checkHealth(), 30_000)
    return () => {
      disposed = true
      window.clearInterval(interval)
    }
  }, [])

  useEffect(() => {
    const handleHashChange = () => setActiveRemoteId(readRemoteFromHash())
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  const activeRemote = remoteApplications.find(remote => remote.id === activeRemoteId) ?? remoteApplications[0]
  const ActiveApplication = activeRemote.component

  return (
    <div className="app-shell">
      <header className="shell-header">
        <a className="brand" href="#customers" aria-label="EON home">
          <span className="brand-mark" aria-hidden="true">e</span>
          <span>
            <strong className="brand-name">EON</strong>
            <small className="brand-context">Service workspace</small>
          </span>
        </a>

        <nav className="shell-navigation" aria-label="Microfrontends">
          {remoteApplications.map(remote => (
            <a
              key={remote.id}
              href={`#${remote.id}`}
              className={remote.id === activeRemoteId ? 'active' : ''}
              aria-current={remote.id === activeRemoteId ? 'page' : undefined}
            >
              {remote.label}
            </a>
          ))}
        </nav>

        <div
          className={`header-status ${systemStatus}`}
          role="status"
          title={healthDetails}
          aria-label={healthDetails || 'Checking system health'}
        >
          <span className="status-dot" />
          {systemStatus === 'operational' && 'All systems operational'}
          {systemStatus === 'degraded' && 'Some systems degraded'}
          {systemStatus === 'offline' && 'Systems offline'}
          {systemStatus === 'checking' && 'Checking systems'}
        </div>
      </header>

      <main className="shell-content">
        <RemoteErrorBoundary key={activeRemote.id} remoteLabel={activeRemote.label}>
          <Suspense
            fallback={
              <div className="remote-loading" role="status">
                <span />
                Loading {activeRemote.label.toLowerCase()}…
              </div>
            }
          >
            <div className="remote-container">
              <ActiveApplication />
            </div>
          </Suspense>
        </RemoteErrorBoundary>
      </main>
    </div>
  )
}

export default App
