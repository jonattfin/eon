import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [unreadCount, setUnreadCount] = useState<number>()
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: '{ messageSummary { unreadCount } }' }),
    })
      .then(async response => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.json()
      })
      .then(result => {
        if (result.errors) throw new Error(result.errors[0].message)
        setUnreadCount(result.data.messageSummary.unreadCount)
      })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Failed to load'))
  }, [])

  return (
    <main style={{ maxWidth: 640, margin: '40px auto', fontFamily: 'sans-serif' }}>
      <h1>Messages microfrontend</h1>
      {error && <p role="alert">Error: {error}</p>}
      {unreadCount === undefined && !error && <p>Loading mock messages...</p>}
      {unreadCount !== undefined && <article><h2>{unreadCount} unread</h2></article>}
    </main>
  )
}

export default App
